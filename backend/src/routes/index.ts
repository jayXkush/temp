import { Router } from 'express';
import authRoutes from './auth.routes';
import lawyerRoutes from './lawyer.routes';
import appointmentRoutes from './appointment.routes';
import paymentRoutes from './payment.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/lawyers', lawyerRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/payments', paymentRoutes);

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'LawMittr API is running' });
});

export default router;
