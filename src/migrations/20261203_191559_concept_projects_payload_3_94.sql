-- Hause Interiors - schema update for Supabase (Postgres)
--
-- Extracted verbatim from src/migrations/20261203_191559_concept_projects_payload_3_94.ts, which is what
-- `payload migrate` would run. Paste the whole file into the Supabase SQL
-- editor and run it once.
--
-- Wrapped in a transaction: if any statement fails nothing is applied, so you
-- can fix it and re-run rather than being left half-migrated.
--
-- The final INSERT records the migration in `payload_migrations`. Without it
-- Payload treats the migration as outstanding and tries to apply it again on
-- the next deploy, which then fails on objects that already exist.

BEGIN;
   ALTER TABLE "_pages_v_blocks_projects_section_projects_highlights" DROP CONSTRAINT "_pages_v_blocks_projects_section_projects_highlights_parent_id_fk";
  
  ALTER TABLE "_pages_v_blocks_regions_directory_regions_specialties" DROP CONSTRAINT "_pages_v_blocks_regions_directory_regions_specialties_parent_id_fk";
  
  ALTER TABLE "_pages_v_blocks_testimonials_grid_testimonials_tags" DROP CONSTRAINT "_pages_v_blocks_testimonials_grid_testimonials_tags_parent_id_fk";
  
  ALTER TABLE "_pages_v_blocks_process_deep_dive_steps_deliverables" DROP CONSTRAINT "_pages_v_blocks_process_deep_dive_steps_deliverables_parent_id_fk";
  
  ALTER TABLE "_pages_v_blocks_services_showcase_services_features" DROP CONSTRAINT "_pages_v_blocks_services_showcase_services_features_parent_id_fk";
  
  DROP INDEX "pages_blocks_regions_directory_regions_specialties_parent_id_idx";
  DROP INDEX "_pages_v_blocks_projects_section_projects_highlights_parent_id_idx";
  DROP INDEX "_pages_v_blocks_regions_directory_regions_specialties_parent_id_idx";
  DROP INDEX "_pages_v_blocks_testimonials_grid_testimonials_tags_parent_id_idx";
  DROP INDEX "_pages_v_blocks_process_deep_dive_steps_deliverables_parent_id_idx";
  DROP INDEX "_pages_v_blocks_services_showcase_services_features_parent_id_idx";
  ALTER TABLE "pages_blocks_projects_section_projects" ADD COLUMN "concept" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_projects_section_projects" ADD COLUMN "concept" boolean DEFAULT false;
  ALTER TABLE "users" ADD COLUMN "reset_password_requested_at" timestamp(3) with time zone;
  ALTER TABLE "_pages_v_blocks_projects_section_projects_highlights" ADD CONSTRAINT "_pages_v_blocks_projects_section_projects_highlight_7e849583_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_projects_section_projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_regions_directory_regions_specialties" ADD CONSTRAINT "_pages_v_blocks_regions_directory_regions_specialti_00b1056c_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_regions_directory_regions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials_grid_testimonials_tags" ADD CONSTRAINT "_pages_v_blocks_testimonials_grid_testimonials_tags_c195ccde_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_testimonials_grid_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_process_deep_dive_steps_deliverables" ADD CONSTRAINT "_pages_v_blocks_process_deep_dive_steps_deliverable_85c3fad8_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_process_deep_dive_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_services_showcase_services_features" ADD CONSTRAINT "_pages_v_blocks_services_showcase_services_features_f35e856b_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_services_showcase_services"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_regions_directory_regions_specialties_b430b59e_idx" ON "pages_blocks_regions_directory_regions_specialties" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_projects_section_projects_highligh_a1816e27_idx" ON "_pages_v_blocks_projects_section_projects_highlights" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_regions_directory_regions_specialt_4d62a032_idx" ON "_pages_v_blocks_regions_directory_regions_specialties" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_grid_testimonials_tag_5c866e90_idx" ON "_pages_v_blocks_testimonials_grid_testimonials_tags" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_process_deep_dive_steps_deliverabl_bfd6c486_idx" ON "_pages_v_blocks_process_deep_dive_steps_deliverables" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_services_showcase_services_feature_7ada56cf_idx" ON "_pages_v_blocks_services_showcase_services_features" USING btree ("_parent_id");

-- Mark this migration as applied, exactly as `payload migrate` would.
-- The batch number continues from whatever is already recorded, so the
-- history stays in order however many updates come later.
INSERT INTO "payload_migrations" ("name", "batch", "updated_at", "created_at")
SELECT '20261203_191559_concept_projects_payload_3_94', COALESCE(MAX("batch"), 0) + 1, now(), now() FROM "payload_migrations";

COMMIT;
