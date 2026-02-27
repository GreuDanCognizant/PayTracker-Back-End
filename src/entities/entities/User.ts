import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Payment } from './Payments';
import { Incoming } from './Incoming';
import { Investing } from './Investing';
import { Budget } from './Budget';

@Index('User_email_key', ['email'], { unique: true })
@Index('User_pkey', ['id'], { unique: true })
@Entity('User', { schema: 'public' })
export class User {
  @PrimaryGeneratedColumn({ type: 'integer', name: 'id' })
  id: number;

  @Column('text', { name: 'email' })
  email: string;

  @Column('text', { name: 'password' })
  password: string;

  @Column('text', { name: 'firstName' })
  firstName: string;

  @Column('text', { name: 'lastName' })
  lastName: string;

  @Column('timestamp without time zone', {
    name: 'createdAt',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @Column('timestamp without time zone', { name: 'updatedAt' })
  updatedAt: Date;

  @Column('text', { name: 'role', default: 'user' })
  role: string;

  @Column({
    type: 'decimal',
    precision: 12,
    scale: 2,
    default: 0.0,
    nullable: true,
  })
  balance: number;

  @Column({
    type: 'varchar',
    length: 10,
    default: 'USD',
    nullable: true,
  })
  currency: string;

  @OneToMany(() => Payment, (payment) => payment.user)
  payments: Payment[];

  @OneToMany(() => Incoming, (incoming) => incoming.user)
  incomings: Incoming[];

  @OneToMany(() => Investing, (investing) => investing.user)
  investings: Investing[];

  @OneToMany(() => Budget, (budget) => budget.user)
  budgets: Budget[];
}
