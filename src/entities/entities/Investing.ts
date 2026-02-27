import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './User';

@Entity('investings')
export class Investing {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.investings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ length: 20 })
  symbol: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 50 })
  type: string; // stock, etf, crypto, bond

  @Column({ type: 'numeric', precision: 14, scale: 6 })
  quantity: number;

  @Column({ type: 'numeric', precision: 14, scale: 4 })
  buy_price: number;

  @Column({ type: 'numeric', precision: 14, scale: 4 })
  current_price: number;

  @Column({ length: 100 })
  category: string;

  @Column({ default: 'USD' })
  currency: string;

  @Column({ length: 50, default: 'one-time' })
  frequency: string;

  @Column({ default: false })
  is_automatic: boolean;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  bought_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
