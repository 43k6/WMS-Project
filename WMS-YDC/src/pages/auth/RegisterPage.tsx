import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Formik, Form, Field, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/core/stores/authStore';
import { cn } from '@/lib/utils';

interface RegisterFormValues {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

const RegisterPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validationSchema = Yup.object({
    firstName: Yup.string()
      .required(t('validation.required'))
      .matches(/^[a-zA-Zأ-ي]+$/, t('validation.nameAlphaOnly')),
    lastName: Yup.string()
      .required(t('validation.required'))
      .matches(/^[a-zA-Zأ-ي]+$/, t('validation.nameAlphaOnly')),
    email: Yup.string()
      .required(t('validation.required'))
      .email(t('validation.emailInvalid')),
    username: Yup.string()
      .required(t('validation.required'))
      .min(3, t('validation.usernameLength'))
      .max(10, t('validation.usernameLength'))
      .matches(/^[a-zA-Z0-9]+$/, t('validation.usernameAlphanumeric')),
    password: Yup.string()
      .required(t('validation.required'))
      .min(8, t('validation.passwordLength'))
      .max(30, t('validation.passwordLength')),
    confirmPassword: Yup.string()
      .required(t('validation.required'))
      .oneOf([Yup.ref('password')], t('validation.passwordMatch')),
  });

  const initialValues: RegisterFormValues = {
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  };

  const getPasswordStrength = (password: string) => {
    if (!password) return { level: 0, label: '' };
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    if (strength <= 2) return { level: 1, label: t('auth.weak'), class: 'strength-weak' };
    if (strength <= 3) return { level: 2, label: t('auth.fair'), class: 'strength-fair' };
    if (strength <= 4) return { level: 3, label: t('auth.good'), class: 'strength-good' };
    return { level: 4, label: t('auth.strong'), class: 'strength-strong' };
  };

  const handleSubmit = (
    values: RegisterFormValues,
    { setSubmitting }: FormikHelpers<RegisterFormValues>
  ) => {
    setTimeout(() => {
      login(
        {
          id: Date.now().toString(),
          username: values.username,
          email: values.email,
          firstName: values.firstName,
          lastName: values.lastName,
        },
        false
      );
      setSubmitting(false);
      navigate('/dashboard');
    }, 1000);
  };

  return (
    <div className="w-full max-w-md">
      <div className="card-elevated p-6 md:p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <UserPlus className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            {t('auth.createAccount')}
          </h1>
          <p className="text-muted-foreground text-sm">
            {t('auth.registerSubtitle')}
          </p>
        </div>

        {/* Form */}
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched, isSubmitting, values }) => {
            const passwordStrength = getPasswordStrength(values.password);
            
            return (
              <Form className="space-y-4">
                {/* Name Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">{t('auth.firstName')}</Label>
                    <Field
                      as={Input}
                      id="firstName"
                      name="firstName"
                      placeholder={t('auth.firstName')}
                      className={cn(
                        errors.firstName && touched.firstName && 'input-error'
                      )}
                    />
                    {errors.firstName && touched.firstName && (
                      <p className="text-xs text-destructive">{errors.firstName}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">{t('auth.lastName')}</Label>
                    <Field
                      as={Input}
                      id="lastName"
                      name="lastName"
                      placeholder={t('auth.lastName')}
                      className={cn(
                        errors.lastName && touched.lastName && 'input-error'
                      )}
                    />
                    {errors.lastName && touched.lastName && (
                      <p className="text-xs text-destructive">{errors.lastName}</p>
                    )}
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email">{t('auth.email')}</Label>
                  <Field
                    as={Input}
                    id="email"
                    name="email"
                    type="email"
                    placeholder={t('auth.email')}
                    className={cn(
                      errors.email && touched.email && 'input-error'
                    )}
                  />
                  {errors.email && touched.email && (
                    <p className="text-xs text-destructive">{errors.email}</p>
                  )}
                </div>

                {/* Username */}
                <div className="space-y-2">
                  <Label htmlFor="username">{t('auth.username')}</Label>
                  <Field
                    as={Input}
                    id="username"
                    name="username"
                    placeholder={t('auth.username')}
                    className={cn(
                      errors.username && touched.username && 'input-error'
                    )}
                  />
                  {errors.username && touched.username && (
                    <p className="text-xs text-destructive">{errors.username}</p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label htmlFor="password">{t('auth.password')}</Label>
                  <div className="relative">
                    <Field
                      as={Input}
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder={t('auth.password')}
                      className={cn(
                        'pe-10',
                        errors.password && touched.password && 'input-error'
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {values.password && (
                    <div className="space-y-1">
                      <div className="strength-meter">
                        <div className={passwordStrength.class} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {t('auth.passwordStrength')}: {passwordStrength.label}
                      </p>
                    </div>
                  )}
                  {errors.password && touched.password && (
                    <p className="text-xs text-destructive">{errors.password}</p>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">{t('auth.confirmPassword')}</Label>
                  <div className="relative">
                    <Field
                      as={Input}
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder={t('auth.confirmPassword')}
                      className={cn(
                        'pe-10',
                        errors.confirmPassword && touched.confirmPassword && 'input-error'
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && touched.confirmPassword && (
                    <p className="text-xs text-destructive">{errors.confirmPassword}</p>
                  )}
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full h-11 mt-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      {t('common.loading')}
                    </span>
                  ) : (
                    t('auth.signUp')
                  )}
                </Button>
              </Form>
            );
          }}
        </Formik>

        {/* Login Link */}
        <div className="mt-6 text-center text-sm">
          <span className="text-muted-foreground">{t('auth.hasAccount')} </span>
          <Link to="/login" className="text-primary font-medium hover:underline">
            {t('auth.signIn')}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
