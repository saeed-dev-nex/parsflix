"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  InputAdornment,
  Alert,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { MailOutline } from "@mui/icons-material";
import { apiPost } from "@/lib/apiHelper";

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

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [validationError, setValidationError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      setValidationError("لطفاً ایمیل خود را وارد کنید");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setValidationError("لطفاً یک ایمیل معتبر وارد کنید");
      return;
    }
    setValidationError("");
    setIsSubmitting(true);

    try {
      await apiPost("/auth/forgot-password", { email: trimmedEmail });
    } catch {
      // عمداً خطا نمایش داده نمی‌شود: پاسخ همیشه یکسان است تا مشخص نشود
      // ایمیل در سیستم وجود دارد یا نه (جلوگیری از enumeration).
    } finally {
      setIsSubmitting(false);
      setSubmitted(true);
    }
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
            sx={{ fontWeight: "bold", mb: 2, textAlign: "center", color: "#fff" }}
          >
            بازیابی رمز عبور
          </Typography>

          <Typography
            variant='body2'
            sx={{ color: "rgba(255, 255, 255, 0.7)", mb: 4, textAlign: "center", lineHeight: 2 }}
          >
            ایمیل حساب کاربری خود را وارد کنید تا لینک بازنشانی رمز عبور برای
            شما ارسال شود.
          </Typography>

          {submitted ? (
            <>
              <Alert severity='success' sx={{ mb: 3 }}>
                اگر حسابی با این ایمیل وجود داشته باشد، لینک بازنشانی رمز عبور
                برای شما ارسال شده است. لطفاً صندوق ورودی (و پوشه اسپم) خود را
                بررسی کنید.
              </Alert>
              <Button
                component={Link}
                href='/login'
                fullWidth
                variant='outlined'
                sx={{ color: "#fff", borderColor: "rgba(255,255,255,0.4)", height: "52px" }}
              >
                بازگشت به صفحه ورود
              </Button>
            </>
          ) : (
            <Box component='form' onSubmit={handleSubmit} noValidate>
              <StyledTextField
                required
                fullWidth
                id='email'
                label='ایمیل'
                name='email'
                autoComplete='email'
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={!!validationError}
                helperText={validationError}
                FormHelperTextProps={{
                  sx: { color: "rgba(255, 82, 82, 0.8)", fontSize: "0.8rem" },
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position='start'>
                        <MailOutline sx={{ color: "rgba(255, 255, 255, 0.7)" }} />
                      </InputAdornment>
                    ),
                  },
                }}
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
                  "ارسال لینک بازنشانی"
                )}
              </SubmitButton>

              <Box sx={{ textAlign: "center" }}>
                <Link
                  href='/login'
                  style={{ color: "rgba(255, 255, 255, 0.7)", textDecoration: "none" }}
                >
                  بازگشت به صفحه ورود
                </Link>
              </Box>
            </Box>
          )}
        </Paper>
      </Container>
    </Box>
  );
}
