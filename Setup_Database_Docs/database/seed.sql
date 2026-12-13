-- Sample data so the list isn't empty on first run.
-- Run after schema.sql:  mysql -u root -p spawnpoint < database/seed.sql
USE spawnpoint;

INSERT INTO games (id, name, is_active, sort_order) VALUES
  ('valorant', 'Valorant', 1, 1),
  ('eafc',     'EA FC',    0, 2),
  ('pubgm',    'PUBG Mobile', 0, 3);

-- Sample players whose posts fill the Duo finder list. They have no password, so nobody signs in as them.
INSERT INTO users (display_name, gamer_tag, city, bio) VALUES
  ('Nafis Rahman',    'nightowl',     'Dhaka',      'Smokes main. Plays late nights.'),
  ('Sadia Islam',     'kalboishakhi', 'Chattogram', 'Entry Duelist grinding to Immortal.'),
  ('Tanvir Ahmed',    'bhaiya_aim',   'Dhaka',      NULL),
  ('Rafi Chowdhury',  'dhk.jett',     'Dhaka',      'Jett one-trick. Need a good Initiator.'),
  ('Mehnaz Karim',    'lotus.lover',  'Sylhet',     'Learning Omen. Patient teammates welcome.'),
  ('Ayon Hossain',    'phantomqueen', 'Dhaka',      'Flex player, mostly Fade and Sova.'),
  ('Demo Player',     'rafx',         'Dhaka',      NULL);

INSERT INTO player_game_profiles (user_id, game_id, in_game_name, rank_tier, rank_division, main_role, server) VALUES
  (1, 'valorant', 'nightowl#BD7',   'Diamond',   2,    'Controller', 'Mumbai'),
  (2, 'valorant', 'kalbo#CTG',      'Ascendant', 1,    'Duelist',    'Singapore'),
  (3, 'valorant', 'bhaiya#AIM',     'Platinum',  3,    'Sentinel',   'Mumbai'),
  (4, 'valorant', 'dhkjett#0001',   'Diamond',   1,    'Duelist',    'Mumbai'),
  (5, 'valorant', 'lotus#SYL',      'Gold',      2,    'Flex',       'Singapore'),
  (6, 'valorant', 'phantomq#BD1',   'Diamond',   3,    'Initiator',  'Mumbai');

INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note, created_at) VALUES
  (1, 'valorant', 'Diamond',   2, 'Controller', 'Mumbai',    1, 'Need an Initiator, chill comp',     NOW() - INTERVAL 2 MINUTE),
  (2, 'valorant', 'Ascendant', 1, 'Duelist',    'Singapore', 1, 'Grinding to Immortal tonight',      NOW() - INTERVAL 5 MINUTE),
  (3, 'valorant', 'Platinum',  3, 'Sentinel',   'Mumbai',    0, 'Comp or unrated, anything',         NOW() - INTERVAL 9 MINUTE),
  (4, 'valorant', 'Diamond',   1, 'Duelist',    'Mumbai',    1, 'Looking for a Sova or Fade main',   NOW() - INTERVAL 14 MINUTE),
  (5, 'valorant', 'Gold',      2, 'Flex',       'Singapore', 1, 'Learning Omen, patient duo please', NOW() - INTERVAL 21 MINUTE);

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

-- Give every player without a picture one of the 16 built-in avatars (spread out so neighbours differ).
UPDATE users
SET avatar_url = CONCAT('/assets/avatars/avatar-', LPAD(1 + MOD(id * 7, 16), 2, '0'), '.svg')
WHERE avatar_url IS NULL;
