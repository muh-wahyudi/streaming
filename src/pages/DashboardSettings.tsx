import { useState, useEffect } from 'react';
import { Settings, User, Mail, Lock, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import DashboardMenu from '@/components/DashboardMenu';
import { getUser } from '@/utils/auth';
import { updateUser, setCurrentUser } from '@/utils/storage';
import { useToast } from '@/hooks/use-toast';

const DashboardSettings = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const user = getUser();

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setEmail(user.email);
    }
  }, []);

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsLoading(true);
    
    const success = updateUser(user.username, { email });
    
    if (success) {
      const updatedUser = { ...user, email };
      setCurrentUser(updatedUser);
      toast({
        title: 'Profile Updated',
        description: 'Your profile has been updated successfully.',
      });
    } else {
      toast({
        title: 'Update Failed',
        description: 'Could not update profile.',
        variant: 'destructive',
      });
    }
    
    setIsLoading(false);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (currentPassword !== user.password) {
      toast({
        title: 'Incorrect Password',
        description: 'Current password is incorrect.',
        variant: 'destructive',
      });
      return;
    }
    
    if (newPassword.length < 6) {
      toast({
        title: 'Password Too Short',
        description: 'New password must be at least 6 characters.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsLoading(true);
    
    const success = updateUser(user.username, { password: newPassword });
    
    if (success) {
      const updatedUser = { ...user, password: newPassword };
      setCurrentUser(updatedUser);
      setCurrentPassword('');
      setNewPassword('');
      toast({
        title: 'Password Changed',
        description: 'Your password has been updated successfully.',
      });
    } else {
      toast({
        title: 'Update Failed',
        description: 'Could not change password.',
        variant: 'destructive',
      });
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen pt-16 flex">
      <DashboardMenu />
      
      <main className="flex-1 p-6 lg:p-8">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Settings className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Settings</h1>
              <p className="text-muted-foreground">Manage your account settings</p>
            </div>
          </div>

          {/* Profile Settings */}
          <div className="glass-card rounded-xl p-6 animate-fade-up">
            <h2 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
              <User className="w-5 h-5" />
              Profile Settings
            </h2>
            
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-foreground">Username</Label>
                <Input
                  id="username"
                  value={username}
                  disabled
                  className="bg-secondary/30 border-border/50"
                />
                <p className="text-xs text-muted-foreground">Username cannot be changed</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-secondary/50 border-border/50 focus:border-primary"
                />
              </div>
              
              <Button type="submit" className="glow-button" disabled={isLoading}>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </form>
          </div>

          {/* Password Settings */}
          <div className="glass-card rounded-xl p-6 animate-fade-up animation-delay-100">
            <h2 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Change Password
            </h2>
            
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword" className="text-foreground">Current Password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="bg-secondary/50 border-border/50 focus:border-primary"
                  placeholder="Enter current password"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="newPassword" className="text-foreground">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="bg-secondary/50 border-border/50 focus:border-primary"
                  placeholder="Enter new password"
                  minLength={6}
                />
              </div>
              
              <Button
                type="submit"
                variant="outline"
                className="border-border hover:bg-secondary"
                disabled={isLoading || !currentPassword || !newPassword}
              >
                Change Password
              </Button>
            </form>
          </div>

          {/* Account Info */}
          <div className="glass-card rounded-xl p-6 animate-fade-up animation-delay-200">
            <h2 className="text-lg font-semibold text-foreground mb-4">Account Information</h2>
            <div className="space-y-2 text-muted-foreground">
              <p>
                <span className="text-foreground font-medium">Member since:</span>{' '}
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardSettings;
