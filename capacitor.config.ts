import type {CapacitorConfig} from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.maytinh.iosapp',
  appName: 'Máy Tính',
  webDir: 'dist',
  ios: {
    contentInset: 'always',
    backgroundColor: '#000000',
  },
};

export default config;
