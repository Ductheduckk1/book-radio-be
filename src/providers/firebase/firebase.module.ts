import { Module } from '@nestjs/common';

import { FirebaseService } from '@providers/firebase/firebase.service';

@Module({
  providers: [FirebaseService],
  exports: [FirebaseService],
})
export class FirebaseModule {}
