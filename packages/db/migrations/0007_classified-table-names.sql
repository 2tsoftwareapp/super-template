SET LOCAL lock_timeout = '5s';--> statement-breakpoint
ALTER TABLE "files" RENAME TO "t_files";--> statement-breakpoint
ALTER TABLE "jobs" RENAME TO "t_jobs";--> statement-breakpoint
ALTER TABLE "notifications" RENAME TO "t_notifications";--> statement-breakpoint
ALTER TABLE "password_resets" RENAME TO "t_password_resets";--> statement-breakpoint
ALTER TABLE "sessions" RENAME TO "t_sessions";--> statement-breakpoint
ALTER TABLE "users" RENAME TO "m_users";--> statement-breakpoint
ALTER TABLE "t_files" RENAME CONSTRAINT "files_pkey" TO "t_files_pkey";--> statement-breakpoint
ALTER TABLE "t_jobs" RENAME CONSTRAINT "jobs_pkey" TO "t_jobs_pkey";--> statement-breakpoint
ALTER TABLE "t_notifications" RENAME CONSTRAINT "notifications_pkey" TO "t_notifications_pkey";--> statement-breakpoint
ALTER TABLE "t_password_resets" RENAME CONSTRAINT "password_resets_pkey" TO "t_password_resets_pkey";--> statement-breakpoint
ALTER TABLE "t_sessions" RENAME CONSTRAINT "sessions_pkey" TO "t_sessions_pkey";--> statement-breakpoint
ALTER TABLE "m_users" RENAME CONSTRAINT "users_pkey" TO "m_users_pkey";--> statement-breakpoint
ALTER TABLE "t_files" RENAME CONSTRAINT "files_storage_key_unique" TO "t_files_storage_key_unique";--> statement-breakpoint
ALTER TABLE "t_password_resets" RENAME CONSTRAINT "password_resets_token_hash_unique" TO "t_password_resets_token_hash_unique";--> statement-breakpoint
ALTER TABLE "m_users" RENAME CONSTRAINT "users_email_unique" TO "m_users_email_unique";--> statement-breakpoint
ALTER TABLE "t_files" RENAME CONSTRAINT "files_uploader_id_users_id_fk" TO "t_files_uploader_id_m_users_id_fk";--> statement-breakpoint
ALTER TABLE "t_notifications" RENAME CONSTRAINT "notifications_user_id_users_id_fk" TO "t_notifications_user_id_m_users_id_fk";--> statement-breakpoint
ALTER TABLE "t_password_resets" RENAME CONSTRAINT "password_resets_user_id_users_id_fk" TO "t_password_resets_user_id_m_users_id_fk";--> statement-breakpoint
ALTER TABLE "t_sessions" RENAME CONSTRAINT "sessions_user_id_users_id_fk" TO "t_sessions_user_id_m_users_id_fk";--> statement-breakpoint
ALTER INDEX "files_uploader_idx" RENAME TO "t_files_uploader_idx";--> statement-breakpoint
ALTER INDEX "jobs_claim_idx" RENAME TO "t_jobs_claim_idx";--> statement-breakpoint
ALTER INDEX "notifications_user_idx" RENAME TO "t_notifications_user_idx";--> statement-breakpoint
ALTER INDEX "password_resets_user_idx" RENAME TO "t_password_resets_user_idx";--> statement-breakpoint
ALTER INDEX "sessions_refresh_token_hash_key" RENAME TO "t_sessions_refresh_token_hash_key";--> statement-breakpoint
ALTER INDEX "sessions_user_idx" RENAME TO "t_sessions_user_idx";
