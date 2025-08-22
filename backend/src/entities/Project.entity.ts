import "reflect-metadata";
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { User } from "./User.entity.";

@Entity()
export class Project {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column()
  owner!: string;

  @Column()
  name!: string;

  @Column()
  url!: string;

  @Column({ type: "bigint" })
  created_at_unix!: number;

  @Column({ default: "pending" })
  status!: string; // pending | ready | error

  @Column({ type: "int", default: 0 })
  stars!: number;

  @Column({ type: "int", default: 0 })
  forks!: number;

  @Column({ type: "int", default: 0 })
  issues!: number;

  // JSONB field to store raw GitHub response
  @Column({ type: "jsonb", nullable: true })
  raw_data: any;

  @ManyToOne(() => User, (user) => user.projects, { onDelete: "CASCADE" })
  added_by!: User;
}
