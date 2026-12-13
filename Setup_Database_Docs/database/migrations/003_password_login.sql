-- Adds email + password sign-in and the two test accounts to an existing SpawnPoint database.
-- New installs don't need this: schema.sql and seed.sql already include it.
-- Run once, in phpMyAdmin (select "spawnpoint", then Import) or:
--   mysql -u root -p spawnpoint < database/migrations/003_password_login.sql
USE spawnpoint;

ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) NULL AFTER email;

-- Two accounts you can sign in with (email + password):
--   user1@gmail.com / user1
--   user2@gmail.com / user2
-- The profiles are made-up sample data.
INSERT INTO users (email, password_hash, display_name, gamer_tag, city, bio) VALUES
  ('user1@gmail.com', 'scrypt$6c9dc21f06629e0c8d805efb31e1aa8c$79ec758227b6e7c943c2363677f5ef03b1911d845c47d4c67c6b6de541f943d8fb6f79e2112ca3cd7517e81b890e1474d13650f610ed57fc298f4aea49b5fff0', 'Arian Mahmud',  'arian.exe', 'Dhaka',      'Initiator main. Sova lineups on every map.'),
  ('user2@gmail.com', 'scrypt$18a5bff0540425f740e981bd248786df$d57a84d9261ce020ba7f4dcafb46cc1ff47be7addb3ec6c7a8ebc89567de4e7e7d2b4c1f5f34d1869a2175ea7e5d6cae12003baf521bf5f2d9289a84b585220b', 'Nabila Rahman', 'nabi.sage', 'Chattogram', 'Sage and Killjoy. Calm comms, no tilt.')
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash);

INSERT INTO player_game_profiles (user_id, game_id, in_game_name, rank_tier, rank_division, main_role, server)
SELECT id, 'valorant', 'arian#BDX',   'Platinum', 2, 'Initiator', 'Mumbai'    FROM users WHERE email = 'user1@gmail.com'
UNION ALL
SELECT id, 'valorant', 'nabila#CTG2', 'Gold',     3, 'Sentinel',  'Singapore' FROM users WHERE email = 'user2@gmail.com'
ON DUPLICATE KEY UPDATE in_game_name = VALUES(in_game_name);
