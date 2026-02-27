import { Budget } from 'src/entities/entities/Budget';
import { Feedback } from 'src/entities/entities/Feedback';
import { Incoming } from 'src/entities/entities/Incoming';
import { Investing } from 'src/entities/entities/Investing';
import { Payment } from 'src/entities/entities/Payments';
import { User } from 'src/entities/entities/User';
import { DataSource } from 'typeorm';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: '',
  database: 'paymentsapp',
  synchronize: false,
  entities: [User, Payment, Incoming, Investing, Budget, Feedback],
});
