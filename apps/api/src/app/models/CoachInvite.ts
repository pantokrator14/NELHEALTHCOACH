// apps/api/src/app/models/CoachInvite.ts
// Enlaces de invitación de un solo uso para coaches de prueba (generados solo por Admin).
// Seguridad (SEC-15):
// - Ni el token del enlace ni el sessionNonce se almacenan en texto plano; solo sus hashes SHA-256.
// - Transición atómica active -> in_use al abrir la página; si el usuario cierra la pestaña, recarga
//   o cancela, el enlace queda inutilizado permanentemente.

import mongoose, { Schema, Document } from 'mongoose';

export type CoachInviteStatus =
  | 'active'
  | 'in_use'
  | 'used'
  | 'abandoned'
  | 'revoked'
  | 'expired';

export interface ICoachInvite extends Document {
  tokenHash: string;
  sessionNonceHash: string | null;
  createdByAdminId: string;
  label: string;
  status: CoachInviteStatus;
  openedAt: Date | null;
  usedAt: Date | null;
  usedByCoachId: string | null;
  revokedAt: Date | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CoachInviteSchema = new Schema<ICoachInvite>(
  {
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    sessionNonceHash: {
      type: String,
      default: null,
    },
    createdByAdminId: {
      type: String,
      required: true,
      index: true,
    },
    label: {
      type: String,
      default: '',
      trim: true,
      maxlength: 80,
    },
    status: {
      type: String,
      enum: ['active', 'in_use', 'used', 'abandoned', 'revoked', 'expired'],
      default: 'active',
      index: true,
    },
    openedAt: {
      type: Date,
      default: null,
    },
    usedAt: {
      type: Date,
      default: null,
    },
    usedByCoachId: {
      type: String,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.CoachInvite ||
  mongoose.model<ICoachInvite>('CoachInvite', CoachInviteSchema);
