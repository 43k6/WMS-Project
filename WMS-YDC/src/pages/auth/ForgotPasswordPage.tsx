import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { KeyRound, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const ForgotPasswordPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Email, 2: Verification & New Password
  const [userEmail, setUserEmail] = useState('');

  // 1. التحقق من البريد الإلكتروني
  const emailSchema = Yup.object({
    email: Yup.string().required(t('validation.required')).email(t('validation.emailInvalid')),
  });

  // 2. التحقق من الرمز وكلمة المرور الجديدة
  const resetSchema = Yup.object({
    code: Yup.string()
      .required(t('validation.required'))
      .matches(/^111111$/, "الرمز غير صحيح (استخدم 111111)"),
    newPassword: Yup.string()
      .required(t('validation.required'))
      .min(8, t('validation.passwordLength')),
    confirmPassword: Yup.string()
      .required(t('validation.required'))
      .oneOf([Yup.ref('newPassword')], t('validation.passwordMatch')),
  });

  return (
    <div className="w-full max-w-md">
      <div className="card-elevated p-6 md:p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            {step === 1 ? <Mail className="h-8 w-8 text-primary" /> : <KeyRound className="h-8 w-8 text-primary" />}
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            {step === 1 ? "نسيت كلمة المرور؟" : "تعيين كلمة مرور جديدة"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {step === 1 
              ? "أدخل بريدك الإلكتروني وسنرسل لك رمز التحقق" 
              : `أدخل الرمز المرسل إلى ${userEmail}`}
          </p>
        </div>

        {step === 1 ? (
          /* المرحلة الأولى: إدخال الإيميل */
          <Formik
            initialValues={{ email: '' }}
            validationSchema={emailSchema}
            onSubmit={(values, { setSubmitting }) => {
              setTimeout(() => {
                setUserEmail(values.email);
                setStep(2);
                setSubmitting(false);
              }, 1000);
            }}
          >
            {({ errors, touched, isSubmitting }) => (
              <Form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Field
                    as={Input}
                    id="email"
                    name="email"
                    placeholder="example@mail.com"
                    className={cn(errors.email && touched.email && 'input-error')}
                  />
                  {errors.email && touched.email && <p className="text-xs text-destructive">{errors.email}</p>}
                </div>
                <Button type="submit" className="w-full h-11" disabled={isSubmitting}>
                  {isSubmitting ? "جاري الإرسال..." : "إرسال رمز التحقق"}
                </Button>
              </Form>
            )}
          </Formik>
        ) : (
          /* المرحلة الثانية: الرمز (111111) والباسورد الجديد */
          <Formik
            initialValues={{ code: '', newPassword: '', confirmPassword: '' }}
            validationSchema={resetSchema}
            onSubmit={(values, { setSubmitting }) => {
              setTimeout(() => {
                alert("تم تغيير كلمة المرور بنجاح!");
                navigate('/login');
                setSubmitting(false);
              }, 1500);
            }}
          >
            {({ errors, touched, isSubmitting }) => (
              <Form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="code">رمز التحقق</Label>
                  <Field as={Input} id="code" name="code" placeholder="111111" />
                  {errors.code && touched.code && <p className="text-xs text-destructive">{errors.code}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">كلمة المرور الجديدة</Label>
                  <Field as={Input} id="newPassword" name="newPassword" type="password" />
                  {errors.newPassword && touched.newPassword && <p className="text-xs text-destructive">{errors.newPassword}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">تأكيد كلمة المرور</Label>
                  <Field as={Input} id="confirmPassword" name="confirmPassword" type="password" />
                  {errors.confirmPassword && touched.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword}</p>}
                </div>
                <Button type="submit" className="w-full h-11" disabled={isSubmitting}>
                  {isSubmitting ? "جاري الحفظ..." : "تغيير كلمة المرور"}
                </Button>
              </Form>
            )}
          </Formik>
        )}

        {/* Back to Login */}
        <div className="mt-6 text-center">
          <Link to="/login" className="text-sm text-muted-foreground hover:text-primary flex items-center justify-center gap-2 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            العودة لتسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;