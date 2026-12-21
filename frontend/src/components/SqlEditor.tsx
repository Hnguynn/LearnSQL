import CodeMirror from '@uiw/react-codemirror';
import { sql } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';
import { keymap } from '@codemirror/view';

interface SqlEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRun?: () => void;
  theme: 'dark' | 'light';
  minHeight?: string;
}

export function SqlEditor({ value, onChange, onRun, theme, minHeight = '140px' }: SqlEditorProps) {
  const runShortcut = keymap.of([
    {
      key: 'Mod-Enter',
      run: () => {
        if (onRun) {
          onRun();
          return true;
        }
        return false;
      },
    },
  ]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 dark:border-slate-700">
      <CodeMirror
        value={value}
        minHeight={minHeight}
        maxHeight="320px"
        theme={theme === 'dark' ? oneDark : 'light'}
        extensions={[sql(), runShortcut]}
        onChange={onChange}
        basicSetup={{
          lineNumbers: true,
          foldGutter: false,
          highlightActiveLine: true,
          autocompletion: true,
        }}
        placeholder="Nhập câu truy vấn SELECT của bạn tại đây... (Nhấn Ctrl+Enter để chạy thử)"
      />
    </div>
  );
}
