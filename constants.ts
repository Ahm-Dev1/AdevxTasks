import { Client, ColumnType } from './types';

export const EMPLOYEES = ['احمد اشرف', 'ريم جابر', 'علا جمال'];

export const DEFAULT_COLORS: string[] = [
  '#fef2f2', // red-50
  '#eff6ff', // blue-50
  '#f7fee7', // lime-50
  '#fffbeb', // amber-50
  '#faf5ff', // purple-50
  '#f0fdfa', // teal-50
  '#fff1f2', // pink-50
];

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'client-1',
    name: 'شركة الأجهزة الحديثة',
    tasks: [
      { id: 'task-1', title: 'تحليل متطلبات العميل "أ"', notes: 'مقابلة أولية مع قسم المالية.', status: ColumnType.UNASSIGNED },
      { id: 'task-2', title: 'إعداد عرض تقديمي لنظام المخزون', notes: 'يجب أن يشمل دورة العمل الكاملة.', status: ColumnType.UNASSIGNED },
      { id: 'task-3', title: 'تخصيص فاتورة المبيعات', notes: 'إضافة حقل "مندوب المبيعات".', assignee: 'احمد اشرف', status: ColumnType.IN_PROGRESS },
      { id: 'task-4', title: 'تكامل مع نظام الدفع الإلكتروني', notes: 'في انتظار بيانات API من العميل.', assignee: 'ريم جابر', status: ColumnType.ON_HOLD },
      { id: 'task-5', title: 'إصلاح خطأ في تقرير الأستاذ العام', notes: 'كانت المشكلة في حسابات الأرصدة الافتتاحية.', assignee: 'احمد اشرف', status: ColumnType.RESOLVED, timeSpent: '3 ساعات' },
    ],
  },
  {
    id: 'client-2',
    name: 'مجموعة العميد التجارية',
    tasks: [
      { id: 'task-6', title: 'تدريب فريق المحاسبة', notes: 'على ميزات القيد الآلي الجديدة.', assignee: 'علا جمال', status: ColumnType.IN_PROGRESS },
      { id: 'task-7', title: 'مراجعة طلبات التخصيص', notes: 'الاجتماع مع مدير المشروع يوم الأحد.', status: ColumnType.UNASSIGNED },
    ]
  }
];

export const VISIBLE_COLUMNS = [ColumnType.UNASSIGNED, ColumnType.IN_PROGRESS, ColumnType.ON_HOLD];
