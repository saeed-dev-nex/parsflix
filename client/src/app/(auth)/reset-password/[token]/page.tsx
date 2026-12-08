"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Visibility, VisibilityOff, LockOutlined } from "@mui/icons-material";
import { apiPost } from "@/lib/apiHelper";
import type { ApiError } from "@/lib/apiHelper";

// --- کامپوننت‌های استایل‌شده (هم‌سبک صفحه ورود) ---
const Logo = styled(Typography)(() => ({
  fontWeight: 900,
  fontSize: "2.5rem",
  letterSpacing: "-1px",
  background: `linear-gradient(90deg, #e50914, #ff5f6d)`,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  marginBottom: "2rem",
  width: "100%",
  textAlign: "center",
}));

const StyledTextField = styled(TextField)(() => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "rgba(51, 51, 51, 0.8)",
    backdropFilter: "blur(10px)",
    borderRadius: "4px",
    height: "60px",
    transition: "all 0.3s ease",
    color: "#fff",
    "&:hover": {
      backgroundColor: "rgba(69, 69, 69, 0.8)",
    },
    "&.Mui-focused": {
      backgroundColor: "rgba(69, 69, 69, 0.9)",
      "& .MuiOutlinedInput-notchedOutline": {
        borderColor: "#e50914",
        borderWidth: "2px",
      },
    },
    "& .MuiOutlinedInput-notchedOutline": {
      borderColor: "rgba(128, 128, 128, 0.7)",
    },
  },
  "& .MuiInputLabel-root": {
    color: "rgba(255, 255, 255, 0.7)",
    "&.Mui-focused": {
      color: "#e50914",
    },
  },
  "& .MuiInputAdornment-root": {
    color: "rgba(255, 255, 255, 0.7)",
  },
  marginBottom: "1.5rem",
}));

const SubmitButton = styled(Button)(() => ({
  backgroundColor: "#e50914",
  color: "#fff",
  height: "60px",
  borderRadius: "4px",
  fontSize: "1.1rem",
  fontWeight: "bold",
  textTransform: "none",
  transition: "all 0.3s ease",
  "&:hover": {
    backgroundColor: "#f40612",
  },
  "&.Mui-disabled": {
    backgroundColor: "rgba(229, 9, 20, 0.5)",
    color: "rgba(255, 255, 255, 0.8)",
  },
}));

export default function ResetPasswordPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token;
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState({
    password: "",
    passwordConfirm: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const errors = { password: "", passwordConfirm: "" };
    let isValid = true;

    if (!password) {
      errors.password = "لطفاً رمز عبور جدید را وارد کنید";
      isValid = false;
    } else if (password.length < 6) {
      errors.password = "رمز عبور باید حداقل ۶ کاراکتر باشد";
      isValid = false;
    }

    if (!passwordConfirm) {
      errors.passwordConfirm = "لطفاً تکرار رمز عبور را وارد کنید";
      isValid = false;
    } else if (passwordConfirm !== password) {
      errors.passwordConfirm = "تکرار رمز عبور با رمز عبور مطابقت ندارد";
      isValid = false;
    }

    setValidationErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError("لینک بازنشانی نامعتبر است.");
      return;
    }
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await apiPost(`/auth/reset-password/${token}`, {
        password,
        passwordConfirm,
      });
      router.push("/login");
    } catch (err) {
      const apiError = err as ApiError;
      setError(
        apiError.message ||
          "خطا در بازنشانی رمز عبور. ممکن است لینک منقضی شده باشد؛ لطفاً دوباره درخواست دهید."
      );
      setIsSubmitting(false);
    }
  };

  const passwordAdornment = {
    startAdornment: (
      <InputAdornment position='start'>
        <LockOutlined sx={{ color: "rgba(255, 255, 255, 0.7)" }} />
      </InputAdornment>
    ),
    endAdornment: (
      <InputAdornment position='end'>
        <IconButton
          aria-label='نمایش یا پنهان‌کردن رمز عبور'
          onClick={() => setShowPassword((prev) => !prev)}
          edge='end'
          sx={{ color: "rgba(255, 255, 255, 0.7)" }}
        >
          {showPassword ? <VisibilityOff /> : <Visibility />}
        </IconButton>
      </InputAdornment>
    ),
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        backgroundImage: `
          linear-gradient(
            to top,
            rgba(0, 0, 0, 0.9) 0%,
            rgba(0, 0, 0, 0.6) 60%,
            rgba(0, 0, 0, 0.9) 100%
          ),
          url("/images/signin-bg.webp")
        `,
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: { xs: "20px 0", md: "40px 0" },
      }}
    >
      <Container maxWidth='sm'>
        <Paper
          elevation={24}
          sx={{
            p: { xs: 4, sm: 5 },
            backgroundColor: "rgba(0, 0, 0, 0.75)",
            backdropFilter: "blur(10px)",
            borderRadius: "8px",
            border: "1px solid rgba(255, 255, 255, 0.05)",
            color: "#fff",
            position: "relative",
            overflow: "hidden",
            "&::before": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "3px",
              background: "linear-gradient(90deg, #e50914, #ff5f6d)",
            },
          }}
        >
          <Link href='/' style={{ textDecoration: "none" }}>
            <Logo variant='h4'>PARSFLIX</Logo>
          </Link>

          <Typography
            variant='h4'
            component='h1'
            sx={{ fontWeight: "bold", mb: 4, textAlign: "center", color: "#fff" }}
          >
            تنظیم رمز عبور جدید
          </Typography>

          {error && (
            <Alert
              severity='error'
              sx={{
                mb: 3,
                backgroundColor: "rgba(211, 47, 47, 0.2)",
                color: "#ff5252",
                border: "1px solid rgba(211, 47, 47, 0.3)",
                borderRadius: "4px",
              }}
            >
              {error}
            </Alert>
          )}

          <Box component='form' onSubmit={handleSubmit} noValidate>
            <StyledTextField
              required
              fullWidth
              name='password'
              label='رمز عبور جدید'
              type={showPassword ? "text" : "password"}
              id='password'
              autoComplete='new-password'
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={!!validationErrors.password}
              helperText={validationErrors.password}
              FormHelperTextProps={{
                sx: { color: "rgba(255, 82, 82, 0.8)", fontSize: "0.8rem" },
              }}
              slotProps={{ input: passwordAdornment }}
            />

            <StyledTextField
              required
              fullWidth
              name='passwordConfirm'
              label='تکرار رمز عبور جدید'
              type={showPassword ? "text" : "password"}
              id='passwordConfirm'
              autoComplete='new-password'
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              error={!!validationErrors.passwordConfirm}
              helperText={validationErrors.passwordConfirm}
              FormHelperTextProps={{
                sx: { color: "rgba(255, 82, 82, 0.8)", fontSize: "0.8rem" },
              }}
              slotProps={{ input: passwordAdornment }}
            />

            <SubmitButton
              type='submit'
              fullWidth
              variant='contained'
              disabled={isSubmitting}
              sx={{ mb: 3 }}
            >
              {isSubmitting ? (
                <CircularProgress size={24} color='inherit' />
              ) : (
                "ذخیره رمز عبور جدید"
              )}
            </SubmitButton>

            <Box sx={{ textAlign: "center" }}>
              <Link
                href='/forgot-password'
                style={{ color: "rgba(255, 255, 255, 0.7)", textDecoration: "none" }}
              >
                درخواست لینک جدید
              </Link>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
