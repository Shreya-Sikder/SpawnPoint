-- SpawnPoint – Duo finder module
-- MySQL 8 / MariaDB 10.6+
-- Run:  mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS spawnpoint CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE spawnpoint;

DROP TABLE IF EXISTS chat_reads;
DROP TABLE IF EXISTS chat_messages;
DROP TABLE IF EXISTS player_game_profiles;
DROP TABLE IF EXISTS duo_matches;
DROP TABLE IF EXISTS duo_posts;
DROP TABLE IF EXISTS games;
DROP TABLE IF EXISTS users;

-- Everyone who signs in.
CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  google_id     VARCHAR(64)  NULL UNIQUE,          -- "sub" from the Google ID token
  email         VARCHAR(255) NULL UNIQUE,
  password_hash VARCHAR(255) NULL,                  -- scrypt hash, for email + password sign-in
  display_name  VARCHAR(100) NOT NULL,
  gamer_tag     VARCHAR(32)  NOT NULL UNIQUE,
  avatar_url    VARCHAR(500) NULL,
  city          VARCHAR(60)  NULL,
  bio           VARCHAR(200) NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_seen_at  DATETIME     NULL
) ENGINE=InnoDB;


-- Games a post can be for. Only active games can take new posts.
CREATE TABLE games (
  id         VARCHAR(20)  PRIMARY KEY,               -- 'valorant', 'eafc', 'pubgm'
  name       VARCHAR(50)  NOT NULL,
  is_active  TINYINT(1)   NOT NULL DEFAULT 0,
  sort_order TINYINT      NOT NULL DEFAULT 0
) ENGINE=InnoDB;

-- A player's details for one game: in-game name, rank, main role, server.
-- Used on the profile and to pre-fill duo posts.
CREATE TABLE player_game_profiles (
  user_id        INT UNSIGNED NOT NULL,
  game_id        VARCHAR(20)  NOT NULL,
  in_game_name   VARCHAR(40)  NULL,                 -- Valorant: Riot ID, e.g. "lilzahzah#BD1"
  rank_tier      VARCHAR(20)  NULL,
  rank_division  TINYINT UNSIGNED NULL,
  main_role      VARCHAR(20)  NULL,
  server         VARCHAR(20)  NULL,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, game_id),
  CONSTRAINT fk_pgp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_pgp_game FOREIGN KEY (game_id) REFERENCES games(id)
) ENGINE=InnoDB;

-- "Looking for a duo" posts.
--   live    : shown in the public list
--   matched : someone accepted it (removed from the list, kept for history)
--   removed : the poster took it down
--   expired : nobody accepted within the time limit
CREATE TABLE duo_posts (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id        INT UNSIGNED NOT NULL,
  game_id        VARCHAR(20)  NOT NULL,
  rank_tier      VARCHAR(20)  NOT NULL,              -- e.g. 'Diamond'
  rank_division  TINYINT UNSIGNED NULL,              -- 1-3, NULL for Radiant
  role           VARCHAR(20)  NOT NULL,              -- e.g. 'Initiator'
  server         VARCHAR(20)  NOT NULL,              -- 'Mumbai' or 'Singapore'
  has_mic        TINYINT(1)   NOT NULL DEFAULT 1,
  note           VARCHAR(60)  NULL,
  status         ENUM('live','matched','removed','expired') NOT NULL DEFAULT 'live',
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  closed_at      DATETIME     NULL,
  CONSTRAINT fk_post_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_post_game FOREIGN KEY (game_id) REFERENCES games(id),
  INDEX idx_posts_feed (game_id, status, created_at),
  INDEX idx_posts_user (user_id, game_id, status)
) ENGINE=InnoDB;

-- One row per accepted post. This is the "duo interactions" history.
CREATE TABLE duo_matches (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  post_id      INT UNSIGNED NOT NULL UNIQUE,         -- a post can only be accepted once
  poster_id    INT UNSIGNED NOT NULL,
  accepter_id  INT UNSIGNED NOT NULL,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_match_post     FOREIGN KEY (post_id)     REFERENCES duo_posts(id) ON DELETE CASCADE,
  CONSTRAINT fk_match_poster   FOREIGN KEY (poster_id)   REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_match_accepter FOREIGN KEY (accepter_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_match_poster (poster_id, created_at),
  INDEX idx_match_accepter (accepter_id, created_at)
) ENGINE=InnoDB;

-- Chat between the two players of a match.
CREATE TABLE chat_messages (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  match_id    INT UNSIGNED NOT NULL,
  sender_id   INT UNSIGNED NOT NULL,
  body        VARCHAR(1000) NOT NULL,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_msg_match  FOREIGN KEY (match_id)  REFERENCES duo_matches(id) ON DELETE CASCADE,
  CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_msg_match (match_id, id)
) ENGINE=InnoDB;

-- How far each player has read in each chat (for unread counts on the Chats page).
CREATE TABLE chat_reads (
  match_id              INT UNSIGNED    NOT NULL,
  user_id               INT UNSIGNED    NOT NULL,
  last_read_message_id  BIGINT UNSIGNED NOT NULL DEFAULT 0,
  updated_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (match_id, user_id),
  CONSTRAINT fk_read_match FOREIGN KEY (match_id) REFERENCES duo_matches(id) ON DELETE CASCADE,
  CONSTRAINT fk_read_user  FOREIGN KEY (user_id)  REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
