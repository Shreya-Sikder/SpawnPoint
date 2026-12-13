-- SpawnPoint demo data: 18 more sign-in accounts, full profiles, duo history and chats.
-- Run AFTER schema.sql and seed.sql, once, on a fresh database:
--   mysql -u root -p spawnpoint < database/demo_data.sql
--   (phpMyAdmin: select "spawnpoint", then Import this file)
-- To start over: import schema.sql, seed.sql, then this file again.
--
-- Sign-in accounts (email / password). user1 and user2 come from seed.sql.
--   user1@gmail.com  / user1   arian.exe      Platinum 2 Initiator, Mumbai
--   user2@gmail.com  / user2   nabi.sage      Gold 3 Sentinel, Singapore
--   user3@gmail.com  / user3   nightowl       Diamond 2 Controller, Mumbai
--   user4@gmail.com  / user4   kalboishakhi   Ascendant 1 Duelist, Singapore
--   user5@gmail.com  / user5   bhaiya_aim     Platinum 3 Sentinel, Mumbai
--   user6@gmail.com  / user6   dhk.jett       Diamond 1 Duelist, Mumbai
--   user7@gmail.com  / user7   lotus.lover    Gold 2 Flex, Singapore
--   user8@gmail.com  / user8   phantomqueen   Diamond 3 Initiator, Mumbai
--   user9@gmail.com  / user9   rafx           Silver 3 Initiator, Mumbai
--   user10@gmail.com / user10  ishraq.op      Immortal 2 Duelist, Mumbai
--   user11@gmail.com / user11  tasnia.kj      Ascendant 3 Sentinel, Singapore
--   user12@gmail.com / user12  fahim.viper    Diamond 1 Controller, Mumbai
--   user13@gmail.com / user13  nuzz           Silver 2 Initiator, Mumbai
--   user14@gmail.com / user14  sakib.reyna    Gold 1 Duelist, Singapore
--   user15@gmail.com / user15  raisa.skye     Platinum 1 Initiator, Mumbai
--   user16@gmail.com / user16  mahin.cypher   Bronze 3 Sentinel, Mumbai
--   user17@gmail.com / user17  labib.radiant  Radiant Duelist, Singapore
--   user18@gmail.com / user18  anika.astra    Iron 2 Controller, Mumbai
--   user19@gmail.com / user19  zarif.flex     Platinum 3 Flex, Singapore
--   user20@gmail.com / user20  proma.breach   Diamond 2 Initiator, Mumbai
-- All profiles are made-up sample data.

USE spawnpoint;

-- The app stores every time in UTC. Without this line, NOW() would use the MySQL server's
-- time zone (often Asia/Dhaka on XAMPP) and every time below would be 6 hours off.
SET time_zone = '+00:00';

-- 1. The 7 sample players from seed.sql get an email, a password, a full bio and a real name.
UPDATE users SET email = 'user3@gmail.com', password_hash = 'scrypt$0191d07e04bef48674d730713d4b3045$a6bfee06ee6348186de073ce9e15d3781af3a32fdf3b35eb2a6e7ccdfad5cc1dff007b294493a86b13fed175ba7afbaa933dc250e9e398bc21f078508dcc3036', display_name = 'Nafis Rahman', city = 'Dhaka', bio = 'Smokes main. Plays late nights. Viper and Omen on every map, calls mid-round.' WHERE gamer_tag = 'nightowl';
UPDATE users SET email = 'user4@gmail.com', password_hash = 'scrypt$4c085a0eb847b6535ee6916c53c887db$77ea66d130bfe73fad1130e3c01a6d50a79697c6909aaf8ec178416858e7a82cd065109fa3491d9b709c8387e2ff18b86cb0b198bb373a922c65c47cf9c82a21', display_name = 'Sadia Islam', city = 'Chattogram', bio = 'Entry Duelist grinding to Immortal. Raze and Neon. Plays for VCT-style comms.' WHERE gamer_tag = 'kalboishakhi';
UPDATE users SET email = 'user5@gmail.com', password_hash = 'scrypt$b8b4ecced9620430fede5142dc3fc2ae$1881b7e6219cfdab59d14e0d958152e40f3d1042577b2d517cb9d8290b9feba9393cffba1948bd260b02a308099f38c334d5a9edb35e99ecb10b09051878ca2a', display_name = 'Tanvir Ahmed', city = 'Dhaka', bio = 'Cypher and Chamber anchor. Holds sites, no ego peeks. Weekend grinder.' WHERE gamer_tag = 'bhaiya_aim';
UPDATE users SET email = 'user6@gmail.com', password_hash = 'scrypt$8e38a8d7f27486dc8a11eee71c5153f8$1d3dbfdb916759a6614283488c588b559814cde0aae5961e5806a3143c935d283797592d58f681b8f03e64bb3bd5c06eaf6b83b0364681a8362160ba6cab3ff4', display_name = 'Rafi Chowdhury', city = 'Dhaka', bio = 'Jett one-trick. Need a good Initiator who flashes for me.' WHERE gamer_tag = 'dhk.jett';
UPDATE users SET email = 'user7@gmail.com', password_hash = 'scrypt$6728704e584fce35a501e9ba9eb130bf$d5f901edc80c4ecc3bad7db9e331d0631b134cb3e158aa68855b5aa021f622787afbb3d0893e3f40346bb625cc767c50013bfcd71ddab0de5b8f59a80ff2e2e0', display_name = 'Mehnaz Karim', city = 'Sylhet', bio = 'Learning Omen. Patient teammates welcome. Lotus and Bind are my maps.' WHERE gamer_tag = 'lotus.lover';
UPDATE users SET email = 'user8@gmail.com', password_hash = 'scrypt$e65fcec75acd9053f2e5d31f740e46e6$84b4061f90211bb0312e4ebc1e08fa8a6f9e41e69c0e05110ab979f8f35a45806b5be9d928929ecbae0d7da5df144be681a69f6eb52a4d7cc9a96f735f28346b', display_name = 'Ayon Hossain', city = 'Dhaka', bio = 'Flex player, mostly Fade and Sova. Phantom over Vandal, always.' WHERE gamer_tag = 'phantomqueen';
UPDATE users SET email = 'user9@gmail.com', password_hash = 'scrypt$fafabf78f320803e8c9147986fa3c7c0$04b3ad0196010d35f79215a20c48435edc181114cc0a30953121c27dd2a78dd65135027d5b5ab956a77de61cda12f7199a4f4100f4bdb7210140b1d0006ce7bd', display_name = 'Rafsan Kabir', city = 'Dhaka', bio = 'Back after a break. KAY/O and Breach, plays evenings after class.' WHERE gamer_tag = 'rafx';

-- 2. Eleven new players.
INSERT INTO users (email, password_hash, display_name, gamer_tag, city, bio) VALUES
  ('user10@gmail.com', 'scrypt$8b0fddc4111b889222a22ab915266949$02108d5a3d4673f8e4d82ff51de69224e5af5107c8a7064332849611d0648101d9f0925bf86885a28f9d1300a86a757dfe7668c292345cf15a9df254f93c764d', 'Ishraq Hasan', 'ishraq.op', 'Dhaka', 'Operator main on Duelist. Scrims with a local team, looking for ranked duo.'),
  ('user11@gmail.com', 'scrypt$6aa9942a087864e90ab702297545f893$7241ae8872432134cf4daefdadf2b58060f1e599c043b7496130a22ef7ffec71267f31c73dae3fe8b675eeac998d9eda974828cf2076b0818a78d3d80d30173a', 'Tasnia Ferdous', 'tasnia.kj', 'Rajshahi', 'Killjoy setups on every site. Calm comms, plays after 9 pm.'),
  ('user12@gmail.com', 'scrypt$78b9c48a6e88cd2f8c1386b1ea9710bd$fba5a6e9f235ef6506930bf27ad0ef06d7bb8e4ac5fe9698cffaf09a98fabc31f84f91d8121f97706770e6d4d92e5f44c028f9074ae3708c34de8b3ce278cc84', 'Fahim Shahriar', 'fahim.viper', 'Khulna', 'Viper lineups for Breeze and Icebox. IGL in a 5-stack, solo queue on weekdays.'),
  ('user13@gmail.com', 'scrypt$85fa12e9c24280f51bb3818424f0f9e1$a7daeb0d308f999a58dcd1ec9563abd026b65ff8d3cbf5e2d4cadd3906fccfce1c0bebdbdbf67dab89cacc90487e64da6938f63b440f838681d8feb26240ae36', 'Nusrat Jahan', 'nuzz', 'Dhaka', 'Skye main, still learning util. Friendly duos only.'),
  ('user14@gmail.com', 'scrypt$3ac8f73c0b6cdbe4b0d23de5489ad211$89854425227f433a2981f304046427728d292f7714826c1fc63945cd27233e9ec59233babe4f89922314d7a4a3a5fea171e08b9aa1a7a5c58eb13fa03d1baacc', 'Sakib Al Mamun', 'sakib.reyna', 'Comilla', 'Reyna and Phoenix. Aim first, think later. Working on that.'),
  ('user15@gmail.com', 'scrypt$0822ba39f79c2aab1723d682cf23ad48$e2de3056328e237d46309395f9b29250543f5a7260c9432d7f00484e80d291b60bec6bd588c7dbd3205cfca2e68d7c410e486e78a27be2607ea590229aba9acd', 'Raisa Tabassum', 'raisa.skye', 'Barishal', 'Skye and Gekko. I flash, you entry. Looking for a Duelist duo.'),
  ('user16@gmail.com', 'scrypt$46bc6e899cfefa6b58b36b9740c294fe$ce9c0f1c1455df27e0f5cb5bab13cc73b3b0e124e4b8d6254243323d20685b1617e36c0f4c97c136050753f6abb04e178d0b3b17e53695229d180a1a43301ac8', 'Mahin Chowdhury', 'mahin.cypher', 'Rangpur', 'New to ranked. Cypher because I like traps.'),
  ('user17@gmail.com', 'scrypt$14679479332cbbfb35f000aa82ce514e$6325f3929b0271253817ebde5c136f92240d2dad33c8ca3d5520defa98772ac93fcc1938b0766f148e4f12830f8c49adb1abed65bdfa52f8315b28a9b60687c9', 'Labib Ahsan', 'labib.radiant', 'Dhaka', 'Radiant on Singapore. Coaching soon. Duo with Immortal+ only.'),
  ('user18@gmail.com', 'scrypt$7ab5182fbb2a5ab69bfdf63839bc1332$19a6e2671a1dca9078bb0b1153e5dd2cba81740b6c051d7982af399641bc13d2212ecd15e42fbbc938841022937e958ab4caa399364365e536ed2c23f4e3bea3', 'Anika Sultana', 'anika.astra', 'Mymensingh', 'Just started playing. Astra because the stars look cool.'),
  ('user19@gmail.com', 'scrypt$57f7290718251b116f2ef5e380ff862e$66e3a7e7354241f50c8f16a4fe3b14de86fdd32778d431749dd3ef473a2a5e40c0108c6582640c0e79416377440af8a0dfaeac39fe8276758bc531ee2ea2ebf8', 'Zarif Haque', 'zarif.flex', 'Sylhet', 'Fills whatever the team needs. Harbor, Fade, Sage.'),
  ('user20@gmail.com', 'scrypt$ad2c6305d1fcc471dfb784f96cdf1345$a5138c794b544eb350513d3e1cec1630d80d2587886dc74e76c9483e1a532a4e566d1505a192b55960258c3c8f0ae28826a9389990cba303f2b97ac042d24a8a', 'Proma Das', 'proma.breach', 'Chattogram', 'Breach stuns into Raze nades. Ascendant goal this act.')
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), display_name = VALUES(display_name), city = VALUES(city), bio = VALUES(bio);

-- 3. Valorant profile for every one of them (rafx had none).
INSERT INTO player_game_profiles (user_id, game_id, in_game_name, rank_tier, rank_division, main_role, server)
SELECT id, 'valorant', 'nightowl#BD7', 'Diamond', 2, 'Controller', 'Mumbai' FROM users WHERE gamer_tag = 'nightowl'
UNION ALL SELECT id, 'valorant', 'kalbo#CTG', 'Ascendant', 1, 'Duelist', 'Singapore' FROM users WHERE gamer_tag = 'kalboishakhi'
UNION ALL SELECT id, 'valorant', 'bhaiya#AIM', 'Platinum', 3, 'Sentinel', 'Mumbai' FROM users WHERE gamer_tag = 'bhaiya_aim'
UNION ALL SELECT id, 'valorant', 'dhkjett#0001', 'Diamond', 1, 'Duelist', 'Mumbai' FROM users WHERE gamer_tag = 'dhk.jett'
UNION ALL SELECT id, 'valorant', 'lotus#SYL', 'Gold', 2, 'Flex', 'Singapore' FROM users WHERE gamer_tag = 'lotus.lover'
UNION ALL SELECT id, 'valorant', 'phantomq#BD1', 'Diamond', 3, 'Initiator', 'Mumbai' FROM users WHERE gamer_tag = 'phantomqueen'
UNION ALL SELECT id, 'valorant', 'rafx#UIU', 'Silver', 3, 'Initiator', 'Mumbai' FROM users WHERE gamer_tag = 'rafx'
UNION ALL SELECT id, 'valorant', 'ishraq#OP1', 'Immortal', 2, 'Duelist', 'Mumbai' FROM users WHERE gamer_tag = 'ishraq.op'
UNION ALL SELECT id, 'valorant', 'tasnia#RAJ', 'Ascendant', 3, 'Sentinel', 'Singapore' FROM users WHERE gamer_tag = 'tasnia.kj'
UNION ALL SELECT id, 'valorant', 'fahim#KHL', 'Diamond', 1, 'Controller', 'Mumbai' FROM users WHERE gamer_tag = 'fahim.viper'
UNION ALL SELECT id, 'valorant', 'nuzz#BD22', 'Silver', 2, 'Initiator', 'Mumbai' FROM users WHERE gamer_tag = 'nuzz'
UNION ALL SELECT id, 'valorant', 'sakib#CML', 'Gold', 1, 'Duelist', 'Singapore' FROM users WHERE gamer_tag = 'sakib.reyna'
UNION ALL SELECT id, 'valorant', 'raisa#BRS', 'Platinum', 1, 'Initiator', 'Mumbai' FROM users WHERE gamer_tag = 'raisa.skye'
UNION ALL SELECT id, 'valorant', 'mahin#RNG', 'Bronze', 3, 'Sentinel', 'Mumbai' FROM users WHERE gamer_tag = 'mahin.cypher'
UNION ALL SELECT id, 'valorant', 'labib#RAD', 'Radiant', NULL, 'Duelist', 'Singapore' FROM users WHERE gamer_tag = 'labib.radiant'
UNION ALL SELECT id, 'valorant', 'anika#MYM', 'Iron', 2, 'Controller', 'Mumbai' FROM users WHERE gamer_tag = 'anika.astra'
UNION ALL SELECT id, 'valorant', 'zarif#SYL2', 'Platinum', 3, 'Flex', 'Singapore' FROM users WHERE gamer_tag = 'zarif.flex'
UNION ALL SELECT id, 'valorant', 'proma#CTG', 'Diamond', 2, 'Initiator', 'Mumbai' FROM users WHERE gamer_tag = 'proma.breach'
ON DUPLICATE KEY UPDATE in_game_name = VALUES(in_game_name), rank_tier = VALUES(rank_tier), rank_division = VALUES(rank_division),
  main_role = VALUES(main_role), server = VALUES(server);

-- Avatars for the new players, and "last seen" times so profiles look lived-in.
UPDATE users
SET avatar_url = CONCAT('/assets/avatars/avatar-', LPAD(1 + MOD(id * 7, 16), 2, '0'), '.svg')
WHERE avatar_url IS NULL;
UPDATE users SET last_seen_at = NOW() - INTERVAL MOD(id * 37, 300) MINUTE WHERE last_seen_at IS NULL;

-- Handy ids for the history below.
SET @arian = (SELECT id FROM users WHERE gamer_tag = 'arian.exe');
SET @nabi = (SELECT id FROM users WHERE gamer_tag = 'nabi.sage');
SET @nightowl = (SELECT id FROM users WHERE gamer_tag = 'nightowl');
SET @kalbo = (SELECT id FROM users WHERE gamer_tag = 'kalboishakhi');
SET @jett = (SELECT id FROM users WHERE gamer_tag = 'dhk.jett');
SET @phantom = (SELECT id FROM users WHERE gamer_tag = 'phantomqueen');
SET @rafx = (SELECT id FROM users WHERE gamer_tag = 'rafx');
SET @ishraq = (SELECT id FROM users WHERE gamer_tag = 'ishraq.op');
SET @tasnia = (SELECT id FROM users WHERE gamer_tag = 'tasnia.kj');
SET @fahim = (SELECT id FROM users WHERE gamer_tag = 'fahim.viper');
SET @nuzz = (SELECT id FROM users WHERE gamer_tag = 'nuzz');
SET @sakib = (SELECT id FROM users WHERE gamer_tag = 'sakib.reyna');
SET @raisa = (SELECT id FROM users WHERE gamer_tag = 'raisa.skye');
SET @mahin = (SELECT id FROM users WHERE gamer_tag = 'mahin.cypher');
SET @labib = (SELECT id FROM users WHERE gamer_tag = 'labib.radiant');
SET @anika = (SELECT id FROM users WHERE gamer_tag = 'anika.astra');
SET @zarif = (SELECT id FROM users WHERE gamer_tag = 'zarif.flex');
SET @proma = (SELECT id FROM users WHERE gamer_tag = 'proma.breach');
SET @lotus = (SELECT id FROM users WHERE gamer_tag = 'lotus.lover');
SET @bhaiya = (SELECT id FROM users WHERE gamer_tag = 'bhaiya_aim');

-- 4. More live posts in the Duo finder (seed.sql already has 5). Like all posts, they expire
--    POST_TTL_MINUTES (default 120) after import; re-import to refresh them.
INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note, created_at) VALUES
  (@ishraq, 'valorant', 'Immortal',  2,    'Duelist',    'Mumbai',    1, 'Op player, need a Sova for ranked',    NOW() - INTERVAL 1 MINUTE),
  (@tasnia, 'valorant', 'Ascendant', 3,    'Sentinel',   'Singapore', 1, 'KJ main, after 9 pm, calm comms',      NOW() - INTERVAL 7 MINUTE),
  (@nuzz,   'valorant', 'Silver',    2,    'Initiator',  'Mumbai',    1, 'Friendly duo, still learning Skye',    NOW() - INTERVAL 11 MINUTE),
  (@raisa,  'valorant', 'Platinum',  1,    'Initiator',  'Mumbai',    1, 'I flash, you entry. Duelists please',  NOW() - INTERVAL 17 MINUTE),
  (@labib,  'valorant', 'Radiant',   NULL, 'Duelist',    'Singapore', 1, 'Immortal+ only, serious ranked',       NOW() - INTERVAL 26 MINUTE),
  (@zarif,  'valorant', 'Platinum',  3,    'Flex',       'Singapore', 0, 'No mic today, can play any role',      NOW() - INTERVAL 33 MINUTE),
  (@anika,  'valorant', 'Iron',      2,    'Controller', 'Mumbai',    1, 'New player, please be patient',        NOW() - INTERVAL 48 MINUTE);

-- Old posts that expired or were taken down (history only, not shown in the list).
INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note, status, created_at, closed_at) VALUES
  (@mahin, 'valorant', 'Bronze',   3, 'Sentinel',   'Mumbai',    1, 'Anyone for unrated?',            'expired', NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 3 DAY + INTERVAL 2 HOUR),
  (@sakib, 'valorant', 'Gold',     1, 'Duelist',    'Singapore', 1, 'Need a Sage',                    'removed', NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 2 DAY + INTERVAL 20 MINUTE),
  (@fahim, 'valorant', 'Diamond',  1, 'Controller', 'Mumbai',    1, 'Breeze specialist, LF Duelist',  'expired', NOW() - INTERVAL 1 DAY, NOW() - INTERVAL 1 DAY + INTERVAL 2 HOUR);

-- 5. Past duos with chats. Each one: the accepted post, the match, the messages, and how far each player has read.

-- arian.exe posted, nabi.sage accepted (2 day ago)
SET @t = NOW() - INTERVAL 2 DAY;
INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note, status, created_at, closed_at)
  VALUES (@arian, 'valorant', 'Platinum', 2, 'Initiator', 'Mumbai', 1, 'Need a Sentinel, Ascent and Bind', 'matched', @t - INTERVAL 4 MINUTE, @t);
SET @post = LAST_INSERT_ID();
INSERT INTO duo_matches (post_id, poster_id, accepter_id, created_at) VALUES (@post, @arian, @nabi, @t);
SET @m = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @nabi, 'hey! accepted your post, I play Sage/KJ', @t + INTERVAL 1 MINUTE);
SET @msg0 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @arian, 'perfect, I am on Sova. Riot ID arian#BDX', @t + INTERVAL 2 MINUTE);
SET @msg1 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @nabi, 'sent the invite', @t + INTERVAL 3 MINUTE);
SET @msg2 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @arian, 'gg that Bind comeback was insane', @t + INTERVAL 40 MINUTE);
SET @msg3 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @nabi, 'your recon darts carried ngl', @t + INTERVAL 41 MINUTE);
SET @msg4 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @arian, 'same time tomorrow?', @t + INTERVAL 42 MINUTE);
SET @msg5 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @nabi, 'yes, 10 pm', @t + INTERVAL 43 MINUTE);
SET @msg6 = LAST_INSERT_ID();
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @arian, @msg6);
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @nabi, @msg6);

-- nightowl posted, arian.exe accepted (1 day ago)
SET @t = NOW() - INTERVAL 1 DAY;
INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note, status, created_at, closed_at)
  VALUES (@nightowl, 'valorant', 'Diamond', 2, 'Controller', 'Mumbai', 1, 'Need an Initiator, chill comp', 'matched', @t - INTERVAL 4 MINUTE, @t);
SET @post = LAST_INSERT_ID();
INSERT INTO duo_matches (post_id, poster_id, accepter_id, created_at) VALUES (@post, @nightowl, @arian, @t);
SET @m = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @arian, 'yo, Sova here. Plat 2 though, ok?', @t + INTERVAL 1 MINUTE);
SET @msg0 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @nightowl, 'fine by me, its unrated first to warm up', @t + INTERVAL 2 MINUTE);
SET @msg1 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @arian, 'cool, adding you now', @t + INTERVAL 3 MINUTE);
SET @msg2 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @nightowl, 'good games. you free this weekend for a 5 stack?', @t + INTERVAL 95 MINUTE);
SET @msg3 = LAST_INSERT_ID();
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @nightowl, @msg3);
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @arian, @msg2);

-- nabi.sage posted, tasnia.kj accepted (3 day ago)
SET @t = NOW() - INTERVAL 3 DAY;
INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note, status, created_at, closed_at)
  VALUES (@nabi, 'valorant', 'Gold', 3, 'Sentinel', 'Singapore', 1, 'Looking for a calm duo', 'matched', @t - INTERVAL 4 MINUTE, @t);
SET @post = LAST_INSERT_ID();
INSERT INTO duo_matches (post_id, poster_id, accepter_id, created_at) VALUES (@post, @nabi, @tasnia, @t);
SET @m = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @tasnia, 'hi, two sentinels is weird but I can flex Skye', @t + INTERVAL 2 MINUTE);
SET @msg0 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @nabi, 'haha sure, lets try', @t + INTERVAL 3 MINUTE);
SET @msg1 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @tasnia, 'that was fun, added you', @t + INTERVAL 60 MINUTE);
SET @msg2 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @tasnia, 'btw my team needs a sub for a scrim on Friday, interested?', @t + INTERVAL 61 MINUTE);
SET @msg3 = LAST_INSERT_ID();
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @nabi, @msg1);
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @tasnia, @msg3);

-- dhk.jett posted, raisa.skye accepted (5 day ago)
SET @t = NOW() - INTERVAL 5 DAY;
INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note, status, created_at, closed_at)
  VALUES (@jett, 'valorant', 'Diamond', 1, 'Duelist', 'Mumbai', 1, 'Looking for a Sova or Fade main', 'matched', @t - INTERVAL 4 MINUTE, @t);
SET @post = LAST_INSERT_ID();
INSERT INTO duo_matches (post_id, poster_id, accepter_id, created_at) VALUES (@post, @jett, @raisa, @t);
SET @m = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @raisa, 'Skye main, I can flash for you', @t + INTERVAL 1 MINUTE);
SET @msg0 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @jett, 'even better, lets go', @t + INTERVAL 2 MINUTE);
SET @msg1 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @jett, 'your flashes were perfect', @t + INTERVAL 70 MINUTE);
SET @msg2 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @raisa, 'gg wp!', @t + INTERVAL 71 MINUTE);
SET @msg3 = LAST_INSERT_ID();
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @jett, @msg3);
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @raisa, @msg3);

-- labib.radiant posted, ishraq.op accepted (1 day ago)
SET @t = NOW() - INTERVAL 1 DAY;
INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note, status, created_at, closed_at)
  VALUES (@labib, 'valorant', 'Radiant', NULL, 'Duelist', 'Singapore', 1, 'Immortal+ only', 'matched', @t - INTERVAL 4 MINUTE, @t);
SET @post = LAST_INSERT_ID();
INSERT INTO duo_matches (post_id, poster_id, accepter_id, created_at) VALUES (@post, @labib, @ishraq, @t);
SET @m = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @ishraq, 'Immortal 2 here, Op main', @t + INTERVAL 1 MINUTE);
SET @msg0 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @labib, 'ok, I will play Jett, you take Chamber', @t + INTERVAL 2 MINUTE);
SET @msg1 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @ishraq, 'deal', @t + INTERVAL 3 MINUTE);
SET @msg2 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @labib, 'you have good crosshair placement, work on your rotations', @t + INTERVAL 120 MINUTE);
SET @msg3 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @ishraq, 'thanks, that means a lot', @t + INTERVAL 121 MINUTE);
SET @msg4 = LAST_INSERT_ID();
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @labib, @msg4);
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @ishraq, @msg4);

-- phantomqueen posted, proma.breach accepted (6 hour ago)
SET @t = NOW() - INTERVAL 6 HOUR;
INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note, status, created_at, closed_at)
  VALUES (@phantom, 'valorant', 'Diamond', 3, 'Initiator', 'Mumbai', 1, 'Double initiator, why not', 'matched', @t - INTERVAL 4 MINUTE, @t);
SET @post = LAST_INSERT_ID();
INSERT INTO duo_matches (post_id, poster_id, accepter_id, created_at) VALUES (@post, @phantom, @proma, @t);
SET @m = LAST_INSERT_ID();

-- kalboishakhi posted, fahim.viper accepted (4 day ago)
SET @t = NOW() - INTERVAL 4 DAY;
INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note, status, created_at, closed_at)
  VALUES (@kalbo, 'valorant', 'Ascendant', 1, 'Duelist', 'Singapore', 1, 'Need a Controller', 'matched', @t - INTERVAL 4 MINUTE, @t);
SET @post = LAST_INSERT_ID();
INSERT INTO duo_matches (post_id, poster_id, accepter_id, created_at) VALUES (@post, @kalbo, @fahim, @t);
SET @m = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @fahim, 'Viper here, Mumbai ping ok for you?', @t + INTERVAL 1 MINUTE);
SET @msg0 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @kalbo, 'I usually play SG but lets try', @t + INTERVAL 2 MINUTE);
SET @msg1 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @kalbo, 'ping was rough, maybe next time on SG', @t + INTERVAL 50 MINUTE);
SET @msg2 = LAST_INSERT_ID();
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @kalbo, @msg2);
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @fahim, @msg1);

-- rafx posted, nuzz accepted (2 day ago)
SET @t = NOW() - INTERVAL 2 DAY;
INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note, status, created_at, closed_at)
  VALUES (@rafx, 'valorant', 'Silver', 3, 'Initiator', 'Mumbai', 1, 'Back after a break, chill games', 'matched', @t - INTERVAL 4 MINUTE, @t);
SET @post = LAST_INSERT_ID();
INSERT INTO duo_matches (post_id, poster_id, accepter_id, created_at) VALUES (@post, @rafx, @nuzz, @t);
SET @m = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @nuzz, 'hiii, also Silver, lets have fun', @t + INTERVAL 1 MINUTE);
SET @msg0 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @rafx, 'yes! no tilt allowed', @t + INTERVAL 2 MINUTE);
SET @msg1 = LAST_INSERT_ID();
INSERT INTO chat_messages (match_id, sender_id, body, created_at) VALUES (@m, @nuzz, 'gg, we won 3 in a row', @t + INTERVAL 80 MINUTE);
SET @msg2 = LAST_INSERT_ID();
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @rafx, @msg2);
INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (@m, @nuzz, @msg2);

-- Done. Unread on sign-in: arian.exe 1 (nightowl), nabi.sage 2 (tasnia.kj), fahim.viper 1 (kalboishakhi).
