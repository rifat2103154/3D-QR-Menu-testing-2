/// <reference types="vite/client" />
import * as React from 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string;
        alt?: string;
        'auto-rotate'?: string;
        'camera-controls'?: string;
        ar?: string;
        'shadow-intensity'?: string;
      };
    }
  }
}
