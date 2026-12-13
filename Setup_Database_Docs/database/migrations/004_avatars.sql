-- Gives every existing player an avatar. Safe to run more than once.
-- New installs don't need this: seed.sql already does it.
-- Run in phpMyAdmin (select "spawnpoint", then Import) or:
--   mysql -u root -p spawnpoint < database/migrations/004_avatars.sql
USE spawnpoint;

-- Give every player without a picture one of the 16 built-in avatars (spread out so neighbours differ).
UPDATE users
SET avatar_url = CONCAT('/assets/avatars/avatar-', LPAD(1 + MOD(id * 7, 16), 2, '0'), '.svg')
WHERE avatar_url IS NULL;
