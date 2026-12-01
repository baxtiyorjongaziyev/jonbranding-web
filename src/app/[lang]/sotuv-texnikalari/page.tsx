import BookLesson from '@/components/sales/book-lesson';
import { getDictionary, type Locale } from '@/lib/dictionaries';
import type uz from '@/locales/uz.json';
import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { ADMIN_COOKIE, TEAM_COOKIE, verifyAdminSession, verifyTeamSession } from '@/lib/admin/auth';
import LoginForm from '@/app/admin/hamkorlar/login-form';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  MessageSquareQuote,
  XCircle,
} from 'lucide-react';

