import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { TimelineTrack } from '@hayverse/shared';
import { User } from '../users/user.entity';

@Entity('scenes')
export class Scene {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Nullable for now - there's no auth yet, so scenes created in this MVP
  // (a single shared, unowned graph) have no owner. Tighten back to NOT NULL
  // once AuthModule/UsersModule land and real accounts can own scenes.
  @Column({ name: 'owner_id', nullable: true })
  ownerId: string | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'owner_id' })
  owner: User | null;

  @Column()
  title: string;

  // Media ref (`s3:<uuid>`) of the scene's cover - shown on the timeline card
  // and by the montage monitor until the scene has a render.
  @Column({ name: 'cover_ref', type: 'varchar', nullable: true })
  coverRef: string | null;

  // The scene's clip on the film timeline, in seconds. Owned by the scene
  // row, not by the graph: the timeline reads every scene's placement
  // without parsing graphs, and edits a scene that isn't open in the editor.
  @Column({ name: 'timeline_start', type: 'double precision', default: 0 })
  timelineStart: number;

  @Column({ name: 'timeline_duration', type: 'double precision', default: 5 })
  timelineDuration: number;

  @Column({ name: 'timeline_track', type: 'smallint', default: 1 })
  timelineTrack: TimelineTrack;

  // Verbatim copy of the frontend's in-memory scene graph shape - see
  // GraphContext.tsx's SceneGraphs (nodes/edges), the source of truth.
  @Column({ type: 'jsonb' })
  graph: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
