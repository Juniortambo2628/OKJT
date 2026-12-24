import { Toaster } from 'react-hot-toast';

/**
 * Where messages show (notifySuccess, notifyError, notifyUndo and
 * react-hot-toast's own): the top right corner. On a phone they stop short of
 * it, because a full-screen dialog has its close button there. Mount once;
 * takes react-hot-toast's <Toaster> props.
 */
export default function MessageHost({ containerClassName = '', ...props }) {
  return <Toaster position="top-right" containerClassName={`max-sm:!right-[72px] ${containerClassName}`.trim()} {...props} />;
}
