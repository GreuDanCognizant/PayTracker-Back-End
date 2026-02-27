import { Body, Controller, Post } from '@nestjs/common';
import { EmailService } from './emails.service';
import { Feedback } from './feedback.dto';

@Controller('email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('send')
  async sendTestEmail(@Body() data: Feedback) {
    await this.emailService.sendEmail(
      'greudanioan@gmail.com',
      data.title + '  ' + data.type,
      'Description--->>>' + data.description + '<<<------' + data.steps
        ? 'Steps---->>>' +
            data.steps +
            '<<<----' +
            'Priority---->>>' +
            data.priority +
            '<<<-----'
        : '',
    );

    return { message: 'Email sent!' };
  }
}
