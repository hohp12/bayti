// إضافات أندرويد الأصلية (تُجمَّع إلى www/vendor/cap.js). على الويب لا تفعل شيئاً.
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
window.CAPX = Capacitor.isNativePlatform() ? { App, Browser, CapacitorUpdater } : {};
