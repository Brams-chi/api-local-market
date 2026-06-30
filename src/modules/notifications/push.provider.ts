import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin        from 'firebase-admin';

@Injectable()
export class PushProvider implements OnModuleInit {
  private readonly logger = new Logger(PushProvider.name);

  constructor(private config: ConfigService) {}

  onModuleInit() {
    const projectId   = this.config.get('FIREBASE_PROJECT_ID');
    const privateKey  = this.config.get<string>('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n');
    const clientEmail = this.config.get('FIREBASE_CLIENT_EMAIL');

    if (projectId && privateKey && clientEmail) {
      admin.initializeApp({
        credential: admin.credential.cert({ projectId, privateKey, clientEmail }),
      });
      this.logger.log('Firebase Admin initialized');
    } else {
      this.logger.warn('Firebase not configured — push notifications disabled');
    }
  }

  async sendToToken(token: string, title: string, body: string, data?: Record<string, string>) {
    try {
      await admin.messaging().send({ token, notification: { title, body }, data });
    } catch (err) {
      this.logger.error('Push send failed', err);
    }
  }
}