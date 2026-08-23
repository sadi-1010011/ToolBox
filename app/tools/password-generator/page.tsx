"use client";

import { useState, useEffect, useCallback } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { Copy, RefreshCw, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const tool = tools.find((t) => t.id === "password-generator")!;

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+~`|}{[]:;?><,./-=";
const AMBIGUOUS = "il1Lo0O";

export default function PasswordGeneratorPage() {
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(16);
  const [useUppercase, setUseUppercase] = useState(true);
  const [useLowercase, setUseLowercase] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  
  const [copied, setCopied] = useState(false);

  const generatePassword = useCallback(() => {
    let charset = "";
    if (useUppercase) charset += UPPERCASE;
    if (useLowercase) charset += LOWERCASE;
    if (useNumbers) charset += NUMBERS;
    if (useSymbols) charset += SYMBOLS;
    
    if (excludeAmbiguous) {
      charset = charset.split("").filter(c => !AMBIGUOUS.includes(c)).join("");
    }

    if (!charset) {
      setPassword("");
      return;
    }

    let newPassword = "";
    
    // Use crypto.getRandomValues for cryptographically secure randomness
    const randomValues = new Uint32Array(length);
    window.crypto.getRandomValues(randomValues);

    for (let i = 0; i < length; i++) {
      newPassword += charset[randomValues[i] % charset.length];
    }
    
    setPassword(newPassword);
    setCopied(false);
  }, [length, useUppercase, useLowercase, useNumbers, useSymbols, excludeAmbiguous]);

  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  const handleCopy = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStrength = (pw: string) => {
    if (!pw) return 0;
    let score = 0;
    if (pw.length > 8) score += 1;
    if (pw.length > 12) score += 1;
    if (/[A-Z]/.test(pw)) score += 1;
    if (/[0-9]/.test(pw)) score += 1;
    if (/[^A-Za-z0-9]/.test(pw)) score += 1;
    return Math.min(score, 4);
  };

  const strength = getStrength(password);
  const strengthColors = ["bg-destructive", "bg-orange-500", "bg-yellow-500", "bg-green-500", "bg-primary"];
  const strengthLabels = ["Very Weak", "Weak", "Fair", "Strong", "Very Strong"];

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
        
        {/* Output Panel */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col items-center">
          <div className="relative w-full max-w-lg mb-6">
            <input
              type="text"
              readOnly
              value={password}
              className="w-full text-center text-3xl font-mono font-bold bg-muted/50 border border-border rounded-lg p-6 pr-16 text-foreground break-all h-24"
              placeholder="Select options..."
            />
            <div className="absolute right-2 top-2 bottom-2 flex flex-col justify-center gap-2">
              <button
                onClick={handleCopy}
                disabled={!password}
                className={cn(
                  "p-2 rounded-md transition-colors",
                  copied ? "bg-green-500/10 text-green-600 dark:text-green-400" : "bg-background hover:bg-muted border border-border text-foreground disabled:opacity-50"
                )}
                title="Copy Password"
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
              <button
                onClick={generatePassword}
                disabled={!password}
                className="p-2 bg-background hover:bg-muted border border-border rounded-md text-foreground transition-colors disabled:opacity-50"
                title="Generate New Password"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="w-full max-w-lg flex items-center gap-4">
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden flex">
              <div 
                className={cn("h-full transition-all duration-500", strengthColors[strength])} 
                style={{ width: `${(strength / 4) * 100}%` }}
              />
            </div>
            <span className={cn("text-xs font-medium uppercase tracking-wide min-w-20 text-right", password ? "text-foreground" : "text-muted-foreground")}>
              {password ? strengthLabels[strength] : "No Output"}
            </span>
          </div>
        </div>

        {/* Configuration Panel */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-6">
          <h3 className="font-semibold text-lg text-foreground">Configuration</h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-sm font-medium text-foreground">Password Length</label>
                <span className="text-sm font-mono font-medium text-primary bg-primary/10 px-2 py-0.5 rounded">{length}</span>
              </div>
              <input
                type="range"
                min="4"
                max="64"
                value={length}
                onChange={(e) => setLength(parseInt(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
              <label className="flex items-center gap-3 p-3 bg-muted/50 border border-border rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                <input 
                  type="checkbox" 
                  checked={useUppercase}
                  onChange={(e) => setUseUppercase(e.target.checked)}
                  className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-foreground">Uppercase</span>
                  <span className="text-xs text-muted-foreground font-mono">A-Z</span>
                </div>
              </label>
              
              <label className="flex items-center gap-3 p-3 bg-muted/50 border border-border rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                <input 
                  type="checkbox" 
                  checked={useLowercase}
                  onChange={(e) => setUseLowercase(e.target.checked)}
                  className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-foreground">Lowercase</span>
                  <span className="text-xs text-muted-foreground font-mono">a-z</span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-muted/50 border border-border rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                <input 
                  type="checkbox" 
                  checked={useNumbers}
                  onChange={(e) => setUseNumbers(e.target.checked)}
                  className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-foreground">Numbers</span>
                  <span className="text-xs text-muted-foreground font-mono">0-9</span>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-muted/50 border border-border rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                <input 
                  type="checkbox" 
                  checked={useSymbols}
                  onChange={(e) => setUseSymbols(e.target.checked)}
                  className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-foreground">Symbols</span>
                  <span className="text-xs text-muted-foreground font-mono">!@#$%^&*</span>
                </div>
              </label>
            </div>
            
            <div className="pt-2">
              <label className="flex items-center gap-3 p-3 bg-muted/50 border border-border rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                <input 
                  type="checkbox" 
                  checked={excludeAmbiguous}
                  onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                  className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-foreground">Exclude Ambiguous Characters</span>
                  <span className="text-xs text-muted-foreground font-mono">i, l, 1, L, o, 0, O</span>
                </div>
              </label>
            </div>

          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
