import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity()
export class Project {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column()
  owner!: string; // owner/login

  @Column()
  name!: string; // repo name

  @Column()
  url!: string;

  @Column({ type: "int", default: 0 })
  stars!: number;

  @Column({ type: "int", default: 0 })
  forks!: number;

  @Column({ type: "int", default: 0 })
  issues!: number;

  @Column({ type: "bigint" })
  created_at_unix!: number; // UTC unix timestamp

  @Column({ default: "pending" })
  status!: string; // 'pending' | 'ready' | 'error'

  @Column({ nullable: true })
  raw_mongo_id?: string; // reference to Mongo document

  @Column()
  added_by!: string; // user id
}
