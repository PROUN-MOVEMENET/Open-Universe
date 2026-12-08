import { MigrationInterface, QueryRunner } from 'typeorm';

// A scene's cover and its clip on the film timeline (start/duration/track)
// used to live only inside the graph jsonb, as params of the scene's
// output_scene node. They move to columns on the scene row so the timeline
// owns them (see docs/DECISIONS.md, "Таймлайн владеет размещением сцен").
//
// Additive only: every column is nullable or has a default, so the API
// version still running during the deploy keeps working, and the old
// frontend (which ignores these fields) does too. No backfill here - the
// frontend moves a scene's legacy output_scene params onto these columns
// the first time it loads that scene, since the old frontend keeps writing
// those params until it's replaced.
export class AddSceneTimelineColumns1786886400000 implements MigrationInterface {
  name = 'AddSceneTimelineColumns1786886400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "scenes" ADD "cover_ref" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "scenes" ADD "timeline_start" double precision NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "scenes" ADD "timeline_duration" double precision NOT NULL DEFAULT '5'`,
    );
    await queryRunner.query(
      `ALTER TABLE "scenes" ADD "timeline_track" smallint NOT NULL DEFAULT '1'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "scenes" DROP COLUMN "timeline_track"`,
    );
    await queryRunner.query(
      `ALTER TABLE "scenes" DROP COLUMN "timeline_duration"`,
    );
    await queryRunner.query(
      `ALTER TABLE "scenes" DROP COLUMN "timeline_start"`,
    );
    await queryRunner.query(`ALTER TABLE "scenes" DROP COLUMN "cover_ref"`);
  }
}
