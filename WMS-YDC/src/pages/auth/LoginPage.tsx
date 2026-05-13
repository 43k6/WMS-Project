import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Formik, Form, Field, FormikHelpers } from "formik";
import * as Yup from "yup";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuthStore } from "@/core/stores/authStore";
import { cn } from "@/lib/utils";
import { authActions } from "../../core/Services/authService.js"; // نخرج من المجلدات لنصل إلى src
import { ApiError } from "@/core/Services/apiClient.js";
import { toast } from "sonner";

interface LoginFormValues {
  username: string;
  password: string;
  rememberMe: boolean;
}

const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const validationSchema = Yup.object({
    username: Yup.string()
      .required(t("validation.required"))
      .min(3, t("validation.usernameLength"))
      .max(10, t("validation.usernameLength"))
      .matches(/^[a-zA-Z0-9]+$/, t("validation.usernameAlphanumeric")),
    password: Yup.string()
      .required(t("validation.required"))
      .min(8, t("validation.passwordLength"))
      .max(30, t("validation.passwordLength")),
  });

  const initialValues: LoginFormValues = {
    username: "",
    password: "",
    rememberMe: false,
  };

  // const handleSubmit = (
  //   values: LoginFormValues,
  //   { setSubmitting }: FormikHelpers<LoginFormValues>
  // ) => {
  //   // Simulate API call
  //   setTimeout(() => {
  //     login(
  //       {
  //         id: '1',
  //         username: values.username,
  //         email: `${values.username}@example.com`,
  //         firstName: 'John',
  //         lastName: 'Doe',
  //       },
  //       values.rememberMe
  //     );
  //     setSubmitting(false);
  //     navigate('/dashboard');
  //   }, 1000);
  // };

  //   const handleSubmit = async (
  //     values: LoginFormValues,
  //     { setSubmitting }: FormikHelpers<LoginFormValues>,
  //   ) => {
  //     try {
  //       const response = await authActions.login({
  //         username: values.username,
  //         password: values.password,
  //       });

  //       login(
  //         {
  //           id: response.data.user.id,
  //           username: response.data.user.username,
  //           firstName: response.data.user.firstName,
  //           lastName: response.data.user.lastName,
  //           accessToken: response.data.accessToken,
  //           role: response.data.role,
  //         },
  //         values.rememberMe,
  //       );
  //       navigate("/dashboard");
  //     } catch (error) {
  //   // 1. نقوم بعمل Type Guard للتأكد من هيكلة الخطأ
  //   const apiError = error as ApiError;

  //   // 2. نستخرج الرسالة من الخاصية message اللي الباك إند أرسلها
  //   const errorMessage = apiError.message || "حدث خطأ غير متوقع";

  //   console.error("Login Error Details:", apiError);

  //   // 3. العرض للمستخدم (يفضل استخدام toast بدلاً من alert لجمالية الواجهة)
  //   //alert(errorMessage);
  //   toast.error(errorMessage);
  // }
  //   };

  const handleSubmit = async (
    values: LoginFormValues,
    { setSubmitting }: FormikHelpers<LoginFormValues>,
  ) => {
    try {
      const response = await authActions.login({
        username: values.username,
        password: values.password,
        rememberMe: values.rememberMe,
      });

      // 1. التحقق من نجاح العملية وجودة البيانات
      if (response.success && response.data?.user) {
        const { user, accessToken, firstName } = response.data;
        // 2. تخزين البيانات في Zustand Store
        login(
          {
            id: Number(user.userID), // تحويل صريح لضمان النوع number
            username: user.username,
            accessToken: accessToken,
            role: user.role,
            firstName: firstName, // الحقل الجديد المدمج
          },
          values.rememberMe,
        );
        toast.success(t("auth.loginSuccess"));

        // 3. التوجيه للوحة التحكم
        navigate("/dashboard");
      } else {
        // في حال كانت success false من الباك إند
        toast.error(response.message || t("auth.loginFailed"));
      }
    } catch (error) {
      // معالجة الأخطاء القادمة من الـ API (مثل 401 أو 500)
      const apiError = error as ApiError;
      const errorMessage = apiError.message || t("auth.errorOccurred");
      toast.error(errorMessage);
    } finally {
      // إعادة زر الإرسال لحالته الطبيعية
      setSubmitting(false);
    }
  };
  return (
    <div className="w-full max-w-md">
      <div className="card-elevated p-6 md:p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <LogIn className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            {t("auth.welcomeBack")}
          </h1>
          <p className="text-muted-foreground text-sm">
            {t("auth.loginSubtitle")}
          </p>
        </div>

        {/* Form */}
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched, isSubmitting, values, setFieldValue }) => (
            <Form className="space-y-5">
              {/* Username */}
              <div className="space-y-2">
                <Label htmlFor="username">{t("auth.username")}</Label>
                <Field
                  as={Input}
                  id="username"
                  name="username"
                  placeholder={t("auth.username")}
                  className={cn(
                    errors.username && touched.username && "input-error",
                  )}
                />
                {errors.username && touched.username && (
                  <p className="text-xs text-destructive">{errors.username}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">{t("auth.password")}</Label>
                <div className="relative">
                  <Field
                    as={Input}
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={t("auth.password")}
                    className={cn(
                      "pe-10",
                      errors.password && touched.password && "input-error",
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
                {errors.password && touched.password && (
                  <p className="text-xs text-destructive">{errors.password}</p>
                )}
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="rememberMe"
                    checked={values.rememberMe}
                    onCheckedChange={(checked) =>
                      setFieldValue("rememberMe", checked)
                    }
                  />
                  <Label
                    htmlFor="rememberMe"
                    className="text-sm font-normal cursor-pointer"
                  >
                    {t("auth.rememberMe")}
                  </Label>
                </div>
                <Link
                  to="/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  {t("auth.forgotPassword")}
                </Link>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full h-11"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    {t("common.loading")}
                  </span>
                ) : (
                  t("auth.signIn")
                )}
              </Button>
            </Form>
          )}
        </Formik>

        {/* Register Link */}
        {/* <div className="mt-6 text-center text-sm">
          <span className="text-muted-foreground">{t('auth.noAccount')} </span>
          <Link to="/register" className="text-primary font-medium hover:underline">
            {t('auth.createAccount')}
          </Link>
        </div> */}
      </div>
    </div>
  );
};

export default LoginPage;
