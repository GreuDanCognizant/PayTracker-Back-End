export class CreateUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  balance?: number;
  currency?: string;
}
