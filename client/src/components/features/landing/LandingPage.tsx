// client/src/components/landing/LandingPage.tsx
'use client';

import React, { SetStateAction, Dispatch } from 'react';
import { Alert, Box, Container } from '@mui/material';
import HeroSection from './HeroSection';
import TrendingSection from './TrendingSection';
import FeaturesSection from './FeaturesSection';
import FaqSection from './FAQ';
import SubscriptionCta from './SubscriptionCta';
import { MediaItem } from '@/types';

interface landingPageProps {
  heroItems: MediaItem[];
  isLoadingHero: boolean;
  email: string;
  setEmail: Dispatch<SetStateAction<string>>;
  handleSubmit: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  isCheckingEmail: boolean;
  error?: string | null;
  top10Movies: MediaItem[];
  isLoadingTop10Movies: boolean;
}

const LandingPage = ({
  heroItems,
  isLoadingHero,
  handleSubmit,
  setEmail,
  email,
  isCheckingEmail,
  error,
  top10Movies,
  isLoadingTop10Movies,
}: landingPageProps) => {
  return (
    <Box sx={{ bgcolor: '#141414', minHeight: '100vh', color: 'white' }}>
      {error && (
        <Container maxWidth='md' sx={{ pt: 3 }}>
          <Alert severity='error'>{error}</Alert>
        </Container>
      )}
      <HeroSection
        items={heroItems}
        isLoading={isLoadingHero}
        handleSubmit={handleSubmit}
        setEmail={setEmail}
        isCheckingEmail={isCheckingEmail}
        email={email}
      />
      <TrendingSection
        topMovies={top10Movies}
        isLoading={isLoadingTop10Movies}
      />
      <FeaturesSection />
      <FaqSection />
      <SubscriptionCta
        handleSubmit={handleSubmit}
        setEmail={setEmail}
        isCheckingEmail={isCheckingEmail}
        email={email}
      />
    </Box>
  );
};

export default LandingPage;
