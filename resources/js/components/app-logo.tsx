    import AppLogoIcon from './app-logo-icon';
    import { useSidebar } from '@/components/ui/sidebar';

    export default function AppLogo() {
        const { state } = useSidebar();

        return (
            <div className={`flex items-center ${state === 'collapsed' ? ' px-0 py-2' : 'px-4 py-4'}`}>
                {state === 'collapsed' ? (
                    <AppLogoIcon className="w-14 h-14 object-contain" />
                ) : (
                    <span
                        className="text-3xl font-semibold leading-none truncate flex items-center
                                bg-gradient-to-br from-green-400 to-blue-900 bg-clip-text text-transparent"
                        style={{ fontFamily: "'Poppins', 'Helvetica', 'Arial', sans-serif" }}
                    >
                        <img
                                src="/apple-touch-icon.png"
                                alt="App Logo"
                        />
                    </span>
                )}
            </div>
        );
    }
