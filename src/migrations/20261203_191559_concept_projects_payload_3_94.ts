import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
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
  CREATE INDEX "_pages_v_blocks_services_showcase_services_feature_7ada56cf_idx" ON "_pages_v_blocks_services_showcase_services_features" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "_pages_v_blocks_projects_section_projects_highlights" DROP CONSTRAINT "_pages_v_blocks_projects_section_projects_highlight_7e849583_fk";
  
  ALTER TABLE "_pages_v_blocks_regions_directory_regions_specialties" DROP CONSTRAINT "_pages_v_blocks_regions_directory_regions_specialti_00b1056c_fk";
  
  ALTER TABLE "_pages_v_blocks_testimonials_grid_testimonials_tags" DROP CONSTRAINT "_pages_v_blocks_testimonials_grid_testimonials_tags_c195ccde_fk";
  
  ALTER TABLE "_pages_v_blocks_process_deep_dive_steps_deliverables" DROP CONSTRAINT "_pages_v_blocks_process_deep_dive_steps_deliverable_85c3fad8_fk";
  
  ALTER TABLE "_pages_v_blocks_services_showcase_services_features" DROP CONSTRAINT "_pages_v_blocks_services_showcase_services_features_f35e856b_fk";
  
  DROP INDEX "pages_blocks_regions_directory_regions_specialties_b430b59e_idx";
  DROP INDEX "_pages_v_blocks_projects_section_projects_highligh_a1816e27_idx";
  DROP INDEX "_pages_v_blocks_regions_directory_regions_specialt_4d62a032_idx";
  DROP INDEX "_pages_v_blocks_testimonials_grid_testimonials_tag_5c866e90_idx";
  DROP INDEX "_pages_v_blocks_process_deep_dive_steps_deliverabl_bfd6c486_idx";
  DROP INDEX "_pages_v_blocks_services_showcase_services_feature_7ada56cf_idx";
  ALTER TABLE "_pages_v_blocks_projects_section_projects_highlights" ADD CONSTRAINT "_pages_v_blocks_projects_section_projects_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_projects_section_projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_regions_directory_regions_specialties" ADD CONSTRAINT "_pages_v_blocks_regions_directory_regions_specialties_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_regions_directory_regions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials_grid_testimonials_tags" ADD CONSTRAINT "_pages_v_blocks_testimonials_grid_testimonials_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_testimonials_grid_testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_process_deep_dive_steps_deliverables" ADD CONSTRAINT "_pages_v_blocks_process_deep_dive_steps_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_process_deep_dive_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_services_showcase_services_features" ADD CONSTRAINT "_pages_v_blocks_services_showcase_services_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_services_showcase_services"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_regions_directory_regions_specialties_parent_id_idx" ON "pages_blocks_regions_directory_regions_specialties" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_projects_section_projects_highlights_parent_id_idx" ON "_pages_v_blocks_projects_section_projects_highlights" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_regions_directory_regions_specialties_parent_id_idx" ON "_pages_v_blocks_regions_directory_regions_specialties" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_grid_testimonials_tags_parent_id_idx" ON "_pages_v_blocks_testimonials_grid_testimonials_tags" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_process_deep_dive_steps_deliverables_parent_id_idx" ON "_pages_v_blocks_process_deep_dive_steps_deliverables" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_services_showcase_services_features_parent_id_idx" ON "_pages_v_blocks_services_showcase_services_features" USING btree ("_parent_id");
  ALTER TABLE "pages_blocks_projects_section_projects" DROP COLUMN "concept";
  ALTER TABLE "_pages_v_blocks_projects_section_projects" DROP COLUMN "concept";
  ALTER TABLE "users" DROP COLUMN "reset_password_requested_at";`)
}
