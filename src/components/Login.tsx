import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { Alert, Button, Card, Field, Heading, Input, Stack, Text } from 'react-typescript-ui';
import * as api from '../api';
import RamLogo from '../assets/Ramslogo.png';

const Login: React.FC<{ onLoggedIn: () => void }> = ({ onLoggedIn }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setBusy(true);
    setError('');
    try {
      await api.login(password);
      onLoggedIn();
    } catch (err) {
      setError(err instanceof api.UnauthorizedError ? 'Wrong password' : 'Cannot reach the server. Check your internet connection.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-wrap">
      <Card variant="outlined" padding="lg" className="login-card">
        <form onSubmit={submit}>
          <Stack gap="md">
            <div className="center">
              <img src={RamLogo} alt="Ram's Aviary logo" className="login-logo" />
              <Heading level={4}>Ram's Aviary</Heading>
              <Text color="muted" size="sm">Enter the password to continue</Text>
            </div>
            <Field label="Password" htmlFor="password">
              <Input
                id="password"
                type="password"
                autoFocus
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                invalid={!!error}
              />
            </Field>
            {error && <Alert color="danger">{error}</Alert>}
            <Button type="submit" fullWidth loading={busy} disabled={!password} leftIcon={<Lock size={16} strokeWidth={1.75} />}>
              Log in
            </Button>
          </Stack>
        </form>
      </Card>
    </div>
  );
};

export default Login;
