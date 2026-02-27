export class Feedback {
  type: 'feedback' | 'bug';
  title: string;
  description: string;
  steps: string | null;
  priority: 'Low' | 'Medium' | 'High' | 'Critical' | null;
}
