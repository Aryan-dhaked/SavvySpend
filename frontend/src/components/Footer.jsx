import React from 'react';
import { Box, Typography, Link, Stack } from '@mui/material';

const Footer = () => (
  <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider', mt: 6, py: 3 }}>
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1}
      justifyContent="space-between"
      alignItems={{ xs: 'flex-start', sm: 'center' }}
      sx={{ maxWidth: 1152, width: '100%', mx: 'auto', px: 2 }}
    >
      <Typography variant="caption" color="text.secondary">
        SavvySpend — your expenses stay on your own backend; nothing is sent to a third party except
        live exchange-rate lookups.
      </Typography>
      <Link
        href="https://github.com/Aryan-dhaked/Savvy_Spend"
        target="_blank"
        rel="noopener noreferrer"
        variant="caption"
        color="text.secondary"
      >
        Source on GitHub
      </Link>
    </Stack>
  </Box>
);

export default Footer;
