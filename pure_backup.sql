-- Database Export
-- Generated on: 2026-03-16T22:24:25.761Z
-- Format: SQL
-- Include Data: true
-- Row Limit: 1000 rows per table

-- Table: comments
CREATE TABLE IF NOT EXISTS comments (id uuid NOT NULL DEFAULT gen_random_uuid(), post_id uuid, user_id uuid, content text NOT NULL, created_at timestamptz DEFAULT now());

-- Foreign key constraints for table: comments
ALTER TABLE comments ADD CONSTRAINT comments_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE;
ALTER TABLE comments ADD CONSTRAINT comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;

-- Data for table: comments
INSERT INTO comments (id, post_id, user_id, content, created_at) VALUES ('8ba4868a-b5c2-4943-bae1-06b695bc0a70', '6c74964f-1388-4f7f-acd3-617194a66f79', '2c5d8714-6737-4f1e-b39a-81df871c05bd', 'مم', '2026-03-14T21:55:19.488Z');
INSERT INTO comments (id, post_id, user_id, content, created_at) VALUES ('bc534be4-2598-4d08-b8e9-d3df76e00b5d', '9ba37658-a849-453d-bccf-5cd383134a85', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b', 'ءءءشش', '2026-03-14T23:15:07.368Z');
INSERT INTO comments (id, post_id, user_id, content, created_at) VALUES ('b354f6d5-ab78-4c0c-9e04-59ca3b2d5553', '98de6714-b4a3-4740-8fe5-53b00146823f', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '333333', '2026-03-14T23:48:57.848Z');
INSERT INTO comments (id, post_id, user_id, content, created_at) VALUES ('921d91ca-9c6b-46d3-95f7-768bd981c76b', '6a2cb1ee-e1a4-4680-8cfe-040ea26d48f6', '3974e1d7-defd-4682-80b6-86fc3cefee6f', 'ببب', '2026-03-15T01:37:45.947Z');
INSERT INTO comments (id, post_id, user_id, content, created_at) VALUES ('3e458e75-fbe3-4bba-9561-2bb9581af95e', 'ef6347da-ca95-40bb-b471-35c4c690639f', 'e0caa72e-8a1a-4163-922a-827c1731b0af', 'ممتاز', '2026-03-15T21:33:57.889Z');
INSERT INTO comments (id, post_id, user_id, content, created_at) VALUES ('4553b76a-0733-4635-ae21-ddab2fddfac2', '946241e2-f05e-4ca1-a851-fcad731e2328', 'e0caa72e-8a1a-4163-922a-827c1731b0af', 'ممتاز', '2026-03-15T21:47:47.066Z');
INSERT INTO comments (id, post_id, user_id, content, created_at) VALUES ('6e4ddbfc-f3b7-40ce-b873-31bc5733fa57', '686ae8b1-a271-4c08-b70b-a4c2cfa60b76', '3974e1d7-defd-4682-80b6-86fc3cefee6f', 'si', '2026-03-15T22:07:48.486Z');
INSERT INTO comments (id, post_id, user_id, content, created_at) VALUES ('95d8c945-f08a-42bb-b9f9-b028160cc222', 'c4ab9294-03a9-48da-95f3-673bf1a6d629', '6d876192-c7b8-433e-9e4d-f20c2f225c86', 'اللهم صلي وسلم وبارك وترحم وتحنن على سيدنا محمد وعلى آل سيدنا محمد', '2026-03-16T00:20:54.256Z');

-- Table: follows
CREATE TABLE IF NOT EXISTS follows (follower_id uuid NOT NULL, following_id uuid NOT NULL);

-- Foreign key constraints for table: follows
ALTER TABLE follows ADD CONSTRAINT follows_follower_id_fkey FOREIGN KEY (follower_id) REFERENCES users (id);
ALTER TABLE follows ADD CONSTRAINT follows_following_id_fkey FOREIGN KEY (following_id) REFERENCES users (id);

-- RLS enabled for table: follows
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: follows
CREATE POLICY follows_delete ON follows FOR DELETE TO public USING ((auth.uid() = follower_id));
CREATE POLICY follows_insert ON follows FOR INSERT TO public WITH CHECK ((auth.uid() = follower_id));
CREATE POLICY follows_select ON follows FOR SELECT TO public USING (true);
CREATE POLICY project_admin_policy ON follows FOR ALL TO project_admin USING (true) WITH CHECK (true);

-- Data for table: follows
INSERT INTO follows (follower_id, following_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b');
INSERT INTO follows (follower_id, following_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', '3974e1d7-defd-4682-80b6-86fc3cefee6f');
INSERT INTO follows (follower_id, following_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', '2c5d8714-6737-4f1e-b39a-81df871c05bd');
INSERT INTO follows (follower_id, following_id) VALUES ('3974e1d7-defd-4682-80b6-86fc3cefee6f', 'e0caa72e-8a1a-4163-922a-827c1731b0af');
INSERT INTO follows (follower_id, following_id) VALUES ('933aca1d-ae70-424d-a376-7647cf4ddbde', '3974e1d7-defd-4682-80b6-86fc3cefee6f');
INSERT INTO follows (follower_id, following_id) VALUES ('933aca1d-ae70-424d-a376-7647cf4ddbde', 'e0caa72e-8a1a-4163-922a-827c1731b0af');
INSERT INTO follows (follower_id, following_id) VALUES ('933aca1d-ae70-424d-a376-7647cf4ddbde', 'b8c72879-1111-2222-3333-444455556666');
INSERT INTO follows (follower_id, following_id) VALUES ('933aca1d-ae70-424d-a376-7647cf4ddbde', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b');
INSERT INTO follows (follower_id, following_id) VALUES ('933aca1d-ae70-424d-a376-7647cf4ddbde', '2c5d8714-6737-4f1e-b39a-81df871c05bd');
INSERT INTO follows (follower_id, following_id) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', '933aca1d-ae70-424d-a376-7647cf4ddbde');
INSERT INTO follows (follower_id, following_id) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', '3974e1d7-defd-4682-80b6-86fc3cefee6f');
INSERT INTO follows (follower_id, following_id) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', 'e0caa72e-8a1a-4163-922a-827c1731b0af');
INSERT INTO follows (follower_id, following_id) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', 'b8c72879-1111-2222-3333-444455556666');
INSERT INTO follows (follower_id, following_id) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b');
INSERT INTO follows (follower_id, following_id) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', '2c5d8714-6737-4f1e-b39a-81df871c05bd');
INSERT INTO follows (follower_id, following_id) VALUES ('933aca1d-ae70-424d-a376-7647cf4ddbde', '6d876192-c7b8-433e-9e4d-f20c2f225c86');
INSERT INTO follows (follower_id, following_id) VALUES ('18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '6d876192-c7b8-433e-9e4d-f20c2f225c86');
INSERT INTO follows (follower_id, following_id) VALUES ('18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '933aca1d-ae70-424d-a376-7647cf4ddbde');
INSERT INTO follows (follower_id, following_id) VALUES ('18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '3974e1d7-defd-4682-80b6-86fc3cefee6f');
INSERT INTO follows (follower_id, following_id) VALUES ('18f26ade-a7f4-4e03-a16a-12f6b0f7499b', 'e0caa72e-8a1a-4163-922a-827c1731b0af');
INSERT INTO follows (follower_id, following_id) VALUES ('18f26ade-a7f4-4e03-a16a-12f6b0f7499b', 'b8c72879-1111-2222-3333-444455556666');
INSERT INTO follows (follower_id, following_id) VALUES ('18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '2c5d8714-6737-4f1e-b39a-81df871c05bd');
INSERT INTO follows (follower_id, following_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', '933aca1d-ae70-424d-a376-7647cf4ddbde');
INSERT INTO follows (follower_id, following_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', '6d876192-c7b8-433e-9e4d-f20c2f225c86');
INSERT INTO follows (follower_id, following_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', 'b8c72879-1111-2222-3333-444455556666');
INSERT INTO follows (follower_id, following_id) VALUES ('3974e1d7-defd-4682-80b6-86fc3cefee6f', '6d876192-c7b8-433e-9e4d-f20c2f225c86');
INSERT INTO follows (follower_id, following_id) VALUES ('3974e1d7-defd-4682-80b6-86fc3cefee6f', '933aca1d-ae70-424d-a376-7647cf4ddbde');
INSERT INTO follows (follower_id, following_id) VALUES ('3974e1d7-defd-4682-80b6-86fc3cefee6f', 'b8c72879-1111-2222-3333-444455556666');
INSERT INTO follows (follower_id, following_id) VALUES ('3974e1d7-defd-4682-80b6-86fc3cefee6f', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b');
INSERT INTO follows (follower_id, following_id) VALUES ('3974e1d7-defd-4682-80b6-86fc3cefee6f', '2c5d8714-6737-4f1e-b39a-81df871c05bd');

-- Table: likes
CREATE TABLE IF NOT EXISTS likes (user_id uuid NOT NULL, post_id uuid NOT NULL);

-- Foreign key constraints for table: likes
ALTER TABLE likes ADD CONSTRAINT likes_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts (id);
ALTER TABLE likes ADD CONSTRAINT likes_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id);

-- RLS enabled for table: likes
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: likes
CREATE POLICY likes_delete ON likes FOR DELETE TO public USING ((auth.uid() = user_id));
CREATE POLICY likes_insert ON likes FOR INSERT TO public WITH CHECK ((auth.uid() = user_id));
CREATE POLICY likes_select ON likes FOR SELECT TO public USING (true);
CREATE POLICY project_admin_policy ON likes FOR ALL TO project_admin USING (true) WITH CHECK (true);

-- Data for table: likes
INSERT INTO likes (user_id, post_id) VALUES ('2c5d8714-6737-4f1e-b39a-81df871c05bd', 'caa36602-f248-4176-afaa-5f9be79c5b6a');
INSERT INTO likes (user_id, post_id) VALUES ('2c5d8714-6737-4f1e-b39a-81df871c05bd', '41f78c90-0659-4e84-b0ca-31e043371977');
INSERT INTO likes (user_id, post_id) VALUES ('2c5d8714-6737-4f1e-b39a-81df871c05bd', 'a8db0df4-f617-4e00-82b9-349cd5186c4c');
INSERT INTO likes (user_id, post_id) VALUES ('2c5d8714-6737-4f1e-b39a-81df871c05bd', '6c74964f-1388-4f7f-acd3-617194a66f79');
INSERT INTO likes (user_id, post_id) VALUES ('2c5d8714-6737-4f1e-b39a-81df871c05bd', '31fae3b2-b6a2-4652-b559-04c5dd4479fc');
INSERT INTO likes (user_id, post_id) VALUES ('18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '9ba37658-a849-453d-bccf-5cd383134a85');
INSERT INTO likes (user_id, post_id) VALUES ('18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '98de6714-b4a3-4740-8fe5-53b00146823f');
INSERT INTO likes (user_id, post_id) VALUES ('3974e1d7-defd-4682-80b6-86fc3cefee6f', '6a2cb1ee-e1a4-4680-8cfe-040ea26d48f6');
INSERT INTO likes (user_id, post_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', 'ef6347da-ca95-40bb-b471-35c4c690639f');
INSERT INTO likes (user_id, post_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', '946241e2-f05e-4ca1-a851-fcad731e2328');
INSERT INTO likes (user_id, post_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', '686ae8b1-a271-4c08-b70b-a4c2cfa60b76');
INSERT INTO likes (user_id, post_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', '6a2cb1ee-e1a4-4680-8cfe-040ea26d48f6');
INSERT INTO likes (user_id, post_id) VALUES ('3974e1d7-defd-4682-80b6-86fc3cefee6f', '946241e2-f05e-4ca1-a851-fcad731e2328');
INSERT INTO likes (user_id, post_id) VALUES ('3974e1d7-defd-4682-80b6-86fc3cefee6f', '686ae8b1-a271-4c08-b70b-a4c2cfa60b76');
INSERT INTO likes (user_id, post_id) VALUES ('3974e1d7-defd-4682-80b6-86fc3cefee6f', 'ef6347da-ca95-40bb-b471-35c4c690639f');
INSERT INTO likes (user_id, post_id) VALUES ('933aca1d-ae70-424d-a376-7647cf4ddbde', '6a2cb1ee-e1a4-4680-8cfe-040ea26d48f6');
INSERT INTO likes (user_id, post_id) VALUES ('933aca1d-ae70-424d-a376-7647cf4ddbde', '686ae8b1-a271-4c08-b70b-a4c2cfa60b76');
INSERT INTO likes (user_id, post_id) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', 'a15dd18d-8247-4a70-b651-b4ff71bfbe0c');
INSERT INTO likes (user_id, post_id) VALUES ('933aca1d-ae70-424d-a376-7647cf4ddbde', '4b5d33ae-8883-4928-b625-4cc20d1e4c97');
INSERT INTO likes (user_id, post_id) VALUES ('933aca1d-ae70-424d-a376-7647cf4ddbde', 'c2ffedc8-40e6-4f36-b98c-2ec26b7e6926');
INSERT INTO likes (user_id, post_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', '4b5d33ae-8883-4928-b625-4cc20d1e4c97');
INSERT INTO likes (user_id, post_id) VALUES ('18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '4b5d33ae-8883-4928-b625-4cc20d1e4c97');
INSERT INTO likes (user_id, post_id) VALUES ('18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '946241e2-f05e-4ca1-a851-fcad731e2328');
INSERT INTO likes (user_id, post_id) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', 'f13eeee6-6097-46b5-9358-d03fbd32fe95');
INSERT INTO likes (user_id, post_id) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', '4b5d33ae-8883-4928-b625-4cc20d1e4c97');
INSERT INTO likes (user_id, post_id) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', '946241e2-f05e-4ca1-a851-fcad731e2328');
INSERT INTO likes (user_id, post_id) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', 'f13eeee6-6097-46b5-9358-d03fbd32fe95');
INSERT INTO likes (user_id, post_id) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', 'c4ab9294-03a9-48da-95f3-673bf1a6d629');

-- Table: messages
CREATE TABLE IF NOT EXISTS messages (id uuid NOT NULL DEFAULT gen_random_uuid(), sender_id uuid, receiver_id uuid, content text, created_at timestamptz DEFAULT now());

-- Foreign key constraints for table: messages
ALTER TABLE messages ADD CONSTRAINT messages_receiver_id_fkey FOREIGN KEY (receiver_id) REFERENCES users (id);
ALTER TABLE messages ADD CONSTRAINT messages_sender_id_fkey FOREIGN KEY (sender_id) REFERENCES users (id);

-- Data for table: messages
INSERT INTO messages (id, sender_id, receiver_id, content, created_at) VALUES ('bd6ab4f4-0986-4b3d-8d94-3d56967c3193', '2c5d8714-6737-4f1e-b39a-81df871c05bd', '2c5d8714-6737-4f1e-b39a-81df871c05bd', 'ببف', '2026-03-14T19:12:05.869Z');
INSERT INTO messages (id, sender_id, receiver_id, content, created_at) VALUES ('5fb285b1-8283-435f-87e0-fff4be3ecb8f', '2c5d8714-6737-4f1e-b39a-81df871c05bd', '2c5d8714-6737-4f1e-b39a-81df871c05bd', 'ررررر', '2026-03-14T22:10:14.206Z');
INSERT INTO messages (id, sender_id, receiver_id, content, created_at) VALUES ('56ea944b-a22a-4036-a35e-b1a3ac82607d', 'e0caa72e-8a1a-4163-922a-827c1731b0af', '2c5d8714-6737-4f1e-b39a-81df871c05bd', 'هلا', '2026-03-15T21:48:34.085Z');
INSERT INTO messages (id, sender_id, receiver_id, content, created_at) VALUES ('6ab4f42c-dabf-4713-89b0-6df497008aa1', '6d876192-c7b8-433e-9e4d-f20c2f225c86', '933aca1d-ae70-424d-a376-7647cf4ddbde', 'بسم الله الرحمن الرحيم', '2026-03-15T22:29:50.331Z');
INSERT INTO messages (id, sender_id, receiver_id, content, created_at) VALUES ('d8da6b9e-a81d-48f9-87ef-5c0dd15ab13a', '933aca1d-ae70-424d-a376-7647cf4ddbde', 'b8c72879-1111-2222-3333-444455556666', 'تست', '2026-03-15T22:40:57.528Z');
INSERT INTO messages (id, sender_id, receiver_id, content, created_at) VALUES ('27670a0e-4703-4072-8f0e-948f27c364b9', 'e0caa72e-8a1a-4163-922a-827c1731b0af', '2c5d8714-6737-4f1e-b39a-81df871c05bd', 'هلال', '2026-03-15T22:42:36.689Z');
INSERT INTO messages (id, sender_id, receiver_id, content, created_at) VALUES ('bae7ef61-1dc0-4cda-b0fc-b66888703f0d', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '933aca1d-ae70-424d-a376-7647cf4ddbde', 'غلللل', '2026-03-15T22:49:52.428Z');

-- Table: notifications
CREATE TABLE IF NOT EXISTS notifications (id uuid NOT NULL DEFAULT gen_random_uuid(), user_id uuid NOT NULL, actor_id uuid, type text NOT NULL, post_id uuid, content text, is_read boolean DEFAULT false, created_at timestamptz DEFAULT now());

-- Foreign key constraints for table: notifications
ALTER TABLE notifications ADD CONSTRAINT notifications_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE;

-- RLS enabled for table: notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: notifications
CREATE POLICY notif_insert ON notifications FOR INSERT TO public WITH CHECK (true);
CREATE POLICY notif_select ON notifications FOR SELECT TO public USING ((auth.uid() = user_id));
CREATE POLICY notif_update ON notifications FOR UPDATE TO public USING ((auth.uid() = user_id));
CREATE POLICY project_admin_policy ON notifications FOR ALL TO project_admin USING (true) WITH CHECK (true);

-- Data for table: notifications
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('11aa9305-b693-49bd-96bb-8e9752c8c7cf', '6d876192-c7b8-433e-9e4d-f20c2f225c86', '933aca1d-ae70-424d-a376-7647cf4ddbde', 'like', '4b5d33ae-8883-4928-b625-4cc20d1e4c97', 'tnntarabic أعجب بمنشورك', false, '2026-03-15T22:30:47.135Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('33941b3c-54ed-4011-b859-10958457e6ee', '6d876192-c7b8-433e-9e4d-f20c2f225c86', '933aca1d-ae70-424d-a376-7647cf4ddbde', 'like', 'c2ffedc8-40e6-4f36-b98c-2ec26b7e6926', 'tnntarabic أعجب بمنشورك', false, '2026-03-15T22:30:48.726Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('c4635eac-ef39-4354-aa26-5de5e1da2c64', '933aca1d-ae70-424d-a376-7647cf4ddbde', '6d876192-c7b8-433e-9e4d-f20c2f225c86', 'like', 'a15dd18d-8247-4a70-b651-b4ff71bfbe0c', 'alizabarh أعجب بمنشورك', true, '2026-03-15T22:28:08.838Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('f3673a4d-cebb-4af3-9bf4-755cee4bfd9f', '6d876192-c7b8-433e-9e4d-f20c2f225c86', '933aca1d-ae70-424d-a376-7647cf4ddbde', 'like', '4b5d33ae-8883-4928-b625-4cc20d1e4c97', 'tnntarabic أعجب بمنشورك', false, '2026-03-15T22:40:29.783Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('84d58ac7-7017-4de5-b48f-a2d95e1dbc1a', '6d876192-c7b8-433e-9e4d-f20c2f225c86', '933aca1d-ae70-424d-a376-7647cf4ddbde', 'like', 'c2ffedc8-40e6-4f36-b98c-2ec26b7e6926', 'tnntarabic أعجب بمنشورك', false, '2026-03-15T22:40:31.240Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('6b02093a-7e7c-4363-932e-6335c06a9802', 'e0caa72e-8a1a-4163-922a-827c1731b0af', '933aca1d-ae70-424d-a376-7647cf4ddbde', 'like', '686ae8b1-a271-4c08-b70b-a4c2cfa60b76', 'tnntarabic أعجب بمنشورك', true, '2026-03-15T22:21:59.668Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('670e16f9-b444-44ca-9db5-ba38d55d1660', '6d876192-c7b8-433e-9e4d-f20c2f225c86', 'e0caa72e-8a1a-4163-922a-827c1731b0af', 'like', '4b5d33ae-8883-4928-b625-4cc20d1e4c97', 'Ali 444 أعجب بمنشورك', false, '2026-03-15T22:42:20.655Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('1cd5a81d-19f7-4943-a660-11958ba844a4', 'e0caa72e-8a1a-4163-922a-827c1731b0af', '3974e1d7-defd-4682-80b6-86fc3cefee6f', 'like', 'ef6347da-ca95-40bb-b471-35c4c690639f', 'سسسسلتات أعجب بمنشورك', true, '2026-03-15T22:07:55.199Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('fdc59c67-fbac-48af-9bc7-aaee64fade41', 'e0caa72e-8a1a-4163-922a-827c1731b0af', '3974e1d7-defd-4682-80b6-86fc3cefee6f', 'repost', '686ae8b1-a271-4c08-b70b-a4c2cfa60b76', 'سسسسلتات أعاد نشر منشورك', true, '2026-03-15T22:07:40.435Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('c64adb24-4c42-4fa9-a099-35e722e4108d', 'e0caa72e-8a1a-4163-922a-827c1731b0af', '3974e1d7-defd-4682-80b6-86fc3cefee6f', 'like', '686ae8b1-a271-4c08-b70b-a4c2cfa60b76', 'سسسسلتات أعجب بمنشورك', true, '2026-03-15T22:07:34.714Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('b4cd72a0-4784-4fa6-ad85-5c469e613afe', '6d876192-c7b8-433e-9e4d-f20c2f225c86', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b', 'like', '4b5d33ae-8883-4928-b625-4cc20d1e4c97', 'مستخدم جديد أعجب بمنشورك', false, '2026-03-15T22:45:08.845Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('e65bb40f-f4f0-46b3-a2ff-ff3e6ec75a43', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '3974e1d7-defd-4682-80b6-86fc3cefee6f', 'repost', '946241e2-f05e-4ca1-a851-fcad731e2328', 'سسسسلتات أعاد نشر منشورك', true, '2026-03-15T22:06:41.042Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('b0403386-d6a8-42a9-9073-3743b1082773', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '3974e1d7-defd-4682-80b6-86fc3cefee6f', 'like', '946241e2-f05e-4ca1-a851-fcad731e2328', 'سسسسلتات أعجب بمنشورك', true, '2026-03-15T22:06:36.754Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('8f3e5589-373c-452b-a9e1-68c9b0607de6', '3974e1d7-defd-4682-80b6-86fc3cefee6f', '933aca1d-ae70-424d-a376-7647cf4ddbde', 'like', '6a2cb1ee-e1a4-4680-8cfe-040ea26d48f6', 'tnntarabic أعجب بمنشورك', true, '2026-03-15T22:21:54.215Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('b49e0964-230e-470c-8eb5-6f76c0fbd0e0', '3974e1d7-defd-4682-80b6-86fc3cefee6f', '6d876192-c7b8-433e-9e4d-f20c2f225c86', 'like', 'f13eeee6-6097-46b5-9358-d03fbd32fe95', 'alizabarh أعجب بمنشورك', false, '2026-03-15T23:11:29.616Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('e5443a04-0a77-4a4e-907d-f2dba6d9034a', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '6d876192-c7b8-433e-9e4d-f20c2f225c86', 'like', '946241e2-f05e-4ca1-a851-fcad731e2328', 'alizabarh أعجب بمنشورك', false, '2026-03-15T23:12:17.868Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('c3e7e92e-b55b-4e6e-9b03-8bdd077d1c27', '3974e1d7-defd-4682-80b6-86fc3cefee6f', 'e0caa72e-8a1a-4163-922a-827c1731b0af', 'like', 'f13eeee6-6097-46b5-9358-d03fbd32fe95', 'Ali 444 أعجب بمنشورك', false, '2026-03-16T00:18:24.481Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('6bec5a8e-1bac-4b91-ba0e-97b8201603ce', 'e0caa72e-8a1a-4163-922a-827c1731b0af', '6d876192-c7b8-433e-9e4d-f20c2f225c86', 'like', 'c4ab9294-03a9-48da-95f3-673bf1a6d629', 'alizabarh أعجب بمنشورك', false, '2026-03-16T00:20:46.503Z');
INSERT INTO notifications (id, user_id, actor_id, type, post_id, content, is_read, created_at) VALUES ('fb6302c4-f361-4e91-b135-935084c51571', 'e0caa72e-8a1a-4163-922a-827c1731b0af', '6d876192-c7b8-433e-9e4d-f20c2f225c86', 'like', 'c4ab9294-03a9-48da-95f3-673bf1a6d629', 'alizabarh أعجب بمنشورك', false, '2026-03-16T00:21:51.900Z');

-- Table: posts
CREATE TABLE IF NOT EXISTS posts (id uuid NOT NULL DEFAULT gen_random_uuid(), user_id uuid, content text, image_url text, likes_count integer DEFAULT 0, comments_count integer DEFAULT 0, views_count integer DEFAULT 0, created_at timestamptz DEFAULT now(), reposts_count integer DEFAULT 0);

-- Foreign key constraints for table: posts
ALTER TABLE posts ADD CONSTRAINT posts_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id);

-- Data for table: posts
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('c4ab9294-03a9-48da-95f3-673bf1a6d629', 'e0caa72e-8a1a-4163-922a-827c1731b0af', 'اللهم صلي وسلم وبارك وترحم وتحنن على سيدنا محمد وعلى آل سيدنا محمد', '', 2, 1, 42, '2026-03-16T00:19:43.098Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('72c09691-4116-4358-998c-eddd703b3944', 'e0caa72e-8a1a-4163-922a-827c1731b0af', 'Wwww', '', 0, 0, 33, '2026-03-16T01:00:28.797Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('a15dd18d-8247-4a70-b651-b4ff71bfbe0c', '933aca1d-ae70-424d-a376-7647cf4ddbde', 'السلام عليكم ورحمة الله ...........كيف حالكم', '', 1, 0, 83, '2026-03-15T22:21:43.370Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('3068e0f1-d831-4358-bed5-f31ceea06e67', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b', 'بسم الله الرحمن الرحيم', '', 0, 0, 29, '2026-03-16T00:24:28.873Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('ef6347da-ca95-40bb-b471-35c4c690639f', 'e0caa72e-8a1a-4163-922a-827c1731b0af', 'dfgdgf', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/892ee89f-e8d0-4653-8898-d511d0d99353%20(1).jpg', 2, 1, 123, '2026-03-15T00:21:29.025Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('686ae8b1-a271-4c08-b70b-a4c2cfa60b76', 'e0caa72e-8a1a-4163-922a-827c1731b0af', 'ئهههه', '', 4, 1, 125, '2026-03-15T00:29:07.534Z', 1);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('9c3a576b-d474-4a27-b8ba-bcb917f2790a', '2c5d8714-6737-4f1e-b39a-81df871c05bd', '', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/post.png', 0, 0, 96, '2026-03-14T19:23:15.760Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('4b5d33ae-8883-4928-b625-4cc20d1e4c97', '6d876192-c7b8-433e-9e4d-f20c2f225c86', 'بسم الله الرحمن الرحيم', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/%D8%B5%D8%A7%D9%84%D8%AD%20%D8%A7%D9%84%D8%B5%D9%85%D8%A7%D8%AF%D8%B3%D8%B3%D9%8A%D9%8A%D8%B3%D8%B3%D8%B3%D8%B3%D8%B3%D9%894.png', 5, 0, 79, '2026-03-15T22:27:58.561Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('f13eeee6-6097-46b5-9358-d03fbd32fe95', '3974e1d7-defd-4682-80b6-86fc3cefee6f', 'ســـــــلام الله عليــــــــه ', '', 2, 0, 49, '2026-03-15T23:10:46.871Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('9ba37658-a849-453d-bccf-5cd383134a85', '2c5d8714-6737-4f1e-b39a-81df871c05bd', 'اللهم صلي وسلم وبارك وترحم وتحنن على سيدنا محمد وعلى آل سيدنا محمد', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/89e5bd33-2bba-46f9-b804-c7ea9043.jpg', 1, 1, 94, '2026-03-14T21:57:43.573Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('98de6714-b4a3-4740-8fe5-53b00146823f', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b', 'سسس', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/3107bbd0-4217-4ac9-a95a-e3bf39c09963.jpg', 1, 1, 102, '2026-03-14T23:15:35.753Z', 1);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('5e79ea14-1d36-46fa-8257-fcbe50bd6bd9', 'e0caa72e-8a1a-4163-922a-827c1731b0af', 'xxxzzdds', '', 0, 0, 125, '2026-03-15T00:21:12.112Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('41f78c90-0659-4e84-b0ca-31e043371977', '2c5d8714-6737-4f1e-b39a-81df871c05bd', 'ءبءءيبئبيب', '', 1, 0, 96, '2026-03-14T19:11:13.494Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('17151399-e8fd-4b7d-8a30-63a5b7f443d5', '3974e1d7-defd-4682-80b6-86fc3cefee6f', 'اللهم لك الحمد ولك الشكر ', '', 0, 0, 26, '2026-03-16T01:13:48.819Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('fe16f88f-8a20-4185-a446-da20853ad3dc', '933aca1d-ae70-424d-a376-7647cf4ddbde', 'ســـــــلام الله عليــــــــه ', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/88662596-682c-45bb-849b-9236017db567.jpg', 0, 0, 84, '2026-03-15T22:22:27.140Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('a8db0df4-f617-4e00-82b9-349cd5186c4c', '2c5d8714-6737-4f1e-b39a-81df871c05bd', '', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/test-image.jpg', 1, 0, 96, '2026-03-14T19:28:33.284Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('dea5ce3b-8d40-424f-8e4a-6cc097d9bf8b', '2c5d8714-6737-4f1e-b39a-81df871c05bd', '', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/post_images/objects/post-test.png', 0, 0, 94, '2026-03-14T19:19:20.541Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('6c74964f-1388-4f7f-acd3-617194a66f79', '2c5d8714-6737-4f1e-b39a-81df871c05bd', 'نعم', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/5e8f0983-123e-40bc-b75a-3f976431eb9a.png', 1, 0, 93, '2026-03-14T21:28:39.645Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('c2ffedc8-40e6-4f36-b98c-2ec26b7e6926', '6d876192-c7b8-433e-9e4d-f20c2f225c86', 'بسم الله الرحمن الرحيم', '', 2, 0, 79, '2026-03-15T22:27:17.572Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('946241e2-f05e-4ca1-a851-fcad731e2328', '18f26ade-a7f4-4e03-a16a-12f6b0f7499b', '555555', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/bn1mx28qenrgc0cv%D8%A8339h4zxar.png', 4, 1, 102, '2026-03-14T23:50:04.980Z', 1);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('31fae3b2-b6a2-4652-b559-04c5dd4479fc', '2c5d8714-6737-4f1e-b39a-81df871c05bd', 'اللل', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/052512bf-7d01-49f6-918b-cbfe6573.jpg', 1, 0, 96, '2026-03-14T19:34:35.576Z', 1);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('caa36602-f248-4176-afaa-5f9be79c5b6a', '2c5d8714-6737-4f1e-b39a-81df871c05bd', 'Hello world! This is a test post from the agent.', '', 1, 0, 96, '2026-03-14T18:59:41.889Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('6a2cb1ee-e1a4-4680-8cfe-040ea26d48f6', '3974e1d7-defd-4682-80b6-86fc3cefee6f', 'ققثققققققق', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/88bc2453-76ad-45d9-babe-d8d82d3f81cf.png', 3, 1, 111, '2026-03-15T01:37:35.353Z', 0);
INSERT INTO posts (id, user_id, content, image_url, likes_count, comments_count, views_count, created_at, reposts_count) VALUES ('9f69dceb-e003-451b-a6ac-5ce6fdaceb30', '2c5d8714-6737-4f1e-b39a-81df871c05bd', '', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/post_images/objects/AOI_d_-moRpX1Vq27JFv6ZmxWXANeYSI.jpg', 0, 0, 96, '2026-03-14T19:17:25.228Z', 0);

-- Table: profiles
CREATE TABLE IF NOT EXISTS profiles (id uuid NOT NULL, email text NOT NULL, name text, handle text, avatar_url text, cover_url text, role text DEFAULT 'user'::text, created_at timestamptz DEFAULT now());

-- Indexes for table: profiles
CREATE UNIQUE INDEX profiles_email_key ON public.profiles USING btree (email);
CREATE UNIQUE INDEX profiles_handle_key ON public.profiles USING btree (handle);

-- Table: reposts
CREATE TABLE IF NOT EXISTS reposts (id uuid NOT NULL DEFAULT gen_random_uuid(), post_id uuid, user_id uuid, created_at timestamptz DEFAULT now());

-- Foreign key constraints for table: reposts
ALTER TABLE reposts ADD CONSTRAINT reposts_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE;
ALTER TABLE reposts ADD CONSTRAINT reposts_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE;

-- RLS enabled for table: reposts
ALTER TABLE reposts ENABLE ROW LEVEL SECURITY;

-- RLS policies for table: reposts
CREATE POLICY project_admin_policy ON reposts FOR ALL TO project_admin USING (true) WITH CHECK (true);
CREATE POLICY reposts_delete ON reposts FOR DELETE TO public USING ((auth.uid() = user_id));
CREATE POLICY reposts_insert ON reposts FOR INSERT TO public WITH CHECK ((auth.uid() = user_id));
CREATE POLICY reposts_select ON reposts FOR SELECT TO public USING (true);

-- Data for table: reposts
INSERT INTO reposts (id, post_id, user_id, created_at) VALUES ('c23630e9-2383-4fa8-8dcc-06d3cb7e4968', '31fae3b2-b6a2-4652-b559-04c5dd4479fc', '2c5d8714-6737-4f1e-b39a-81df871c05bd', '2026-03-14T21:55:30.467Z');
INSERT INTO reposts (id, post_id, user_id, created_at) VALUES ('0ef9c680-b48e-4738-b475-7467cf0045fb', '98de6714-b4a3-4740-8fe5-53b00146823f', 'e0caa72e-8a1a-4163-922a-827c1731b0af', '2026-03-15T21:49:39.898Z');
INSERT INTO reposts (id, post_id, user_id, created_at) VALUES ('6bace36c-eaa2-478c-838a-168d1bb06d12', '946241e2-f05e-4ca1-a851-fcad731e2328', '3974e1d7-defd-4682-80b6-86fc3cefee6f', '2026-03-15T22:06:40.738Z');
INSERT INTO reposts (id, post_id, user_id, created_at) VALUES ('48bfe613-1ef1-42af-95db-e5e9c1e47aeb', '686ae8b1-a271-4c08-b70b-a4c2cfa60b76', '3974e1d7-defd-4682-80b6-86fc3cefee6f', '2026-03-15T22:07:39.771Z');

-- Table: users
CREATE TABLE IF NOT EXISTS users (id uuid NOT NULL DEFAULT gen_random_uuid(), username text, display_name text, bio text, profile_pic text, cover_pic text, created_at timestamptz DEFAULT now(), email text, phone text);

-- Indexes for table: users
CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);
CREATE UNIQUE INDEX users_phone_key ON public.users USING btree (phone);
CREATE UNIQUE INDEX users_username_key ON public.users USING btree (username);

-- Data for table: users
INSERT INTO users (id, username, display_name, bio, profile_pic, cover_pic, created_at, email, phone) VALUES ('e0caa72e-8a1a-4163-922a-827c1731b0af', 'badeelaliabdukareem', 'علي بديل', 'اللهم صلي وسلم وبارك وترحم وتحنن على سيدنا محمد وعلى آل سيدنا محمد', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/AMW1TPp5diAxOvzJGMwCsZv0PZRZoBi8.jpg', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/yupp-generated-image-940481.png', '2026-03-15T00:13:03.572Z', 'badeelaliabdukareem@gmail.com', NULL);
INSERT INTO users (id, username, display_name, bio, profile_pic, cover_pic, created_at, email, phone) VALUES ('2c5d8714-6737-4f1e-b39a-81df871c05bd', 'admin', 'المستخدم الرئيسي', 'مرحباً بكم في ملفي الشخصي الأساسي.', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/063b8dbd-5972-40f4-b394-17252df563cd.jpg', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/Whisk_de99b29fcc8e030b9314ce472d85e586dr.jpeg', '2026-03-14T18:46:12.092Z', NULL, NULL);
INSERT INTO users (id, username, display_name, bio, profile_pic, cover_pic, created_at, email, phone) VALUES ('b8c72879-1111-2222-3333-444455556666', 'testuser', 'Test', NULL, NULL, NULL, '2026-03-14T23:34:52.892Z', 'test@test.com', NULL);
INSERT INTO users (id, username, display_name, bio, profile_pic, cover_pic, created_at, email, phone) VALUES ('933aca1d-ae70-424d-a376-7647cf4ddbde', 'tnntarabic', 'tnntarabic', 'اللهم صلي وسلم وبارك وترحم وتحنن على سيدنا محمد وعلى آل سيدنا محمد', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/7225a32e-fcf4-456b-b6b9-cbc3230de158.jpg', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/6c57f9c6-fde7-413b-b5e4-725464b7ec95.jpg', '2026-03-15T22:18:29.898Z', NULL, NULL);
INSERT INTO users (id, username, display_name, bio, profile_pic, cover_pic, created_at, email, phone) VALUES ('6d876192-c7b8-433e-9e4d-f20c2f225c86', 'alizabarh', 'alizabarh', 'اللهم صلي وسلم وبارك وترحم وتحنن على سيدنا محمد وعلى آل سيدنا محمد', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/963fbc30-c557-4157-813b-e9cd6f6a9090.jpg', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/c899963f-13a8-4f41-b6d1-33a2863aa6bf.jpg', '2026-03-15T22:25:51.703Z', NULL, NULL);
INSERT INTO users (id, username, display_name, bio, profile_pic, cover_pic, created_at, email, phone) VALUES ('18f26ade-a7f4-4e03-a16a-12f6b0f7499b', 'user_18f26', 'مستخدم جديد', 'بسم الله الرحمن الرحيم', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/feba499a-38c7-4719-b456-0b4a2f03.jpg', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/085e0037-5691-4bf5-942b-41be0cd9.jpg', '2026-03-14T23:01:13.526Z', 'alialializabarh@gmail.com', '');
INSERT INTO users (id, username, display_name, bio, profile_pic, cover_pic, created_at, email, phone) VALUES ('3974e1d7-defd-4682-80b6-86fc3cefee6f', 'aliabdulkareemmokrar', 'مكرر', '', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/%D8%A7%D9%84%D9%85%D9%87%D9%86%D8%AF%D8%B3.png', 'https://mr4c9ahw.eu-central.insforge.app/api/storage/buckets/uploads/objects/%D8%A7%D9%84%D8%B4%D9%87%D8%AF%D8%A7%D8%A1-1%D8%B4%D9%87%D9%8A%D8%AF.jpg', '2026-03-15T01:36:07.880Z', NULL, NULL);

