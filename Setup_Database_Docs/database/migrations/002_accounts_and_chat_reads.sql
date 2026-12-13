-- Upgrade an existing SpawnPoint database from version 1 (first Duo finder release).
-- New installs don't need this: schema.sql already has everything.
-- Run:  mysql -u root -p spawnpoint < database/migrations/002_accounts_and_chat_reads.sql
USE spawnpoint;

ALTER TABLE users
  ADD COLUMN bio          VARCHAR(200) NULL AFTER city,
  ADD COLUMN updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at,
  ADD COLUMN last_seen_at DATETIME NULL AFTER updated_at;

CREATE TABLE IF NOT EXISTS player_game_profiles (
  user_id        INT UNSIGNED NOT NULL,
  game_id        VARCHAR(20)  NOT NULL,
  in_game_name   VARCHAR(40)  NULL,
  rank_tier      VARCHAR(20)  NULL,
  rank_division  TINYINT UNSIGNED NULL,
  main_role      VARCHAR(20)  NULL,
  server         VARCHAR(20)  NULL,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, game_id),
  CONSTRAINT fk_pgp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_pgp_game FOREIGN KEY (game_id) REFERENCES games(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS chat_reads (
  match_id              INT UNSIGNED    NOT NULL,
  user_id               INT UNSIGNED    NOT NULL,
  last_read_message_id  BIGINT UNSIGNED NOT NULL DEFAULT 0,
  updated_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (match_id, user_id),
  CONSTRAINT fk_read_match FOREIGN KEY (match_id) REFERENCES duo_matches(id) ON DELETE CASCADE,
  CONSTRAINT fk_read_user  FOREIGN KEY (user_id)  REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
