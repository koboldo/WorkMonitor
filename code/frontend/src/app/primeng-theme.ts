import { definePreset } from '@primeuix/themes';
import Lara from '@primeuix/themes/lara';
import { providePrimeNG } from 'primeng/config';
import { Calendar } from './_models/calendar';

export const WorkMonitorPreset = definePreset(Lara, {
    semantic: {
        primary: {
            50: '{blue.50}',
            100: '{blue.100}',
            200: '{blue.200}',
            300: '{blue.300}',
            400: '{blue.400}',
            500: '{blue.500}',
            600: '{blue.600}',
            700: '{blue.700}',
            800: '{blue.800}',
            900: '{blue.900}',
            950: '{blue.950}'
        }
    },
    components: {
        dialog: {
            root: {
                borderColor: '{surface.400}',
                shadow: '0 12px 32px rgba(0, 0, 0, 0.28), 0 2px 8px rgba(0, 0, 0, 0.14)'
            }
        }
    }
});

const plCalendar = new Calendar();

export function provideWorkMonitorPrimeNG() {
    return providePrimeNG({
        theme: {
            preset: WorkMonitorPreset,
            options: {
                darkModeSelector: false,
                cssLayer: {
                    name: 'primeng',
                    order: 'bootstrap, primeng'
                }
            }
        },
        translation: {
            firstDayOfWeek: plCalendar.firstDayOfWeek,
            dayNames: plCalendar.dayNames,
            dayNamesShort: plCalendar.dayNamesShort,
            dayNamesMin: plCalendar.dayNamesMin,
            monthNames: plCalendar.monthNames,
            monthNamesShort: plCalendar.monthNamesShort,
            today: 'Dziś',
            clear: 'Wyczyść'
        }
    });
}
