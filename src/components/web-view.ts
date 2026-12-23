import { WebView as NativeWebView } from 'react-native-webview';

export type { WebViewMessageEvent } from 'react-native-webview';

/**
 * react-native-webview 14.0.1 types its class as `WebView<P = undefined>` with
 * props `WebViewProps & P`, which collapses to `never` and rejects every prop.
 * Binding `P` here restores the real props. Drop once the package fixes it.
 */
export const WebView = NativeWebView<object>;
export type WebViewHandle = NativeWebView<object>;
