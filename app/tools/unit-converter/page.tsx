"use client";

import { useState, useEffect } from "react";
import { ToolLayout } from "@/components/tools/ToolLayout";
import { tools } from "@/lib/registry";
import { ArrowDownUp } from "lucide-react";

const tool = tools.find((t) => t.id === "unit-converter")!;

type Category = "Length" | "Weight" | "Temperature" | "Area" | "Volume" | "Speed" | "Data";

interface Unit {
  id: string;
  name: string;
  factor?: number; // Multiply base unit by this to get unit (if base -> unit) 
                   // Wait, it's easier to say: baseUnit * factor = this unit 
                   // Or: this unit * factor = base unit. Let's use: this unit = base unit * factor
                   // Actually, easiest is: valueInBase = valueInUnit * toBaseFactor
  toBase?: (val: number) => number;
  fromBase?: (val: number) => number;
}

const unitData: Record<Category, { base: string; units: Unit[] }> = {
  Length: {
    base: "meter",
    units: [
      { id: "meter", name: "Meters", toBase: (v) => v, fromBase: (v) => v },
      { id: "kilometer", name: "Kilometers", toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: "centimeter", name: "Centimeters", toBase: (v) => v / 100, fromBase: (v) => v * 100 },
      { id: "millimeter", name: "Millimeters", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: "mile", name: "Miles", toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
      { id: "yard", name: "Yards", toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144 },
      { id: "foot", name: "Feet", toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      { id: "inch", name: "Inches", toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    ],
  },
  Weight: {
    base: "gram",
    units: [
      { id: "gram", name: "Grams", toBase: (v) => v, fromBase: (v) => v },
      { id: "kilogram", name: "Kilograms", toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: "milligram", name: "Milligrams", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: "metric_ton", name: "Metric Tons", toBase: (v) => v * 1000000, fromBase: (v) => v / 1000000 },
      { id: "pound", name: "Pounds", toBase: (v) => v * 453.59237, fromBase: (v) => v / 453.59237 },
      { id: "ounce", name: "Ounces", toBase: (v) => v * 28.34952, fromBase: (v) => v / 28.34952 },
    ],
  },
  Temperature: {
    base: "celsius",
    units: [
      { id: "celsius", name: "Celsius", toBase: (v) => v, fromBase: (v) => v },
      { id: "fahrenheit", name: "Fahrenheit", toBase: (v) => (v - 32) * 5/9, fromBase: (v) => (v * 9/5) + 32 },
      { id: "kelvin", name: "Kelvin", toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
  },
  Area: {
    base: "square_meter",
    units: [
      { id: "square_meter", name: "Square Meters", toBase: (v) => v, fromBase: (v) => v },
      { id: "square_kilometer", name: "Square Kilometers", toBase: (v) => v * 1e6, fromBase: (v) => v / 1e6 },
      { id: "hectare", name: "Hectares", toBase: (v) => v * 10000, fromBase: (v) => v / 10000 },
      { id: "acre", name: "Acres", toBase: (v) => v * 4046.856, fromBase: (v) => v / 4046.856 },
      { id: "square_foot", name: "Square Feet", toBase: (v) => v * 0.092903, fromBase: (v) => v / 0.092903 },
      { id: "square_mile", name: "Square Miles", toBase: (v) => v * 2589988.11, fromBase: (v) => v / 2589988.11 },
    ],
  },
  Volume: {
    base: "liter",
    units: [
      { id: "liter", name: "Liters", toBase: (v) => v, fromBase: (v) => v },
      { id: "milliliter", name: "Milliliters", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: "cubic_meter", name: "Cubic Meters", toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: "gallon_us", name: "Gallons (US)", toBase: (v) => v * 3.78541, fromBase: (v) => v / 3.78541 },
      { id: "quart_us", name: "Quarts (US)", toBase: (v) => v * 0.946353, fromBase: (v) => v / 0.946353 },
      { id: "pint_us", name: "Pints (US)", toBase: (v) => v * 0.473176, fromBase: (v) => v / 0.473176 },
      { id: "cup_us", name: "Cups (US)", toBase: (v) => v * 0.236588, fromBase: (v) => v / 0.236588 },
      { id: "fluid_ounce_us", name: "Fluid Ounces (US)", toBase: (v) => v * 0.0295735, fromBase: (v) => v / 0.0295735 },
    ],
  },
  Speed: {
    base: "mps",
    units: [
      { id: "mps", name: "Meters per second", toBase: (v) => v, fromBase: (v) => v },
      { id: "kmh", name: "Kilometers per hour", toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6 },
      { id: "mph", name: "Miles per hour", toBase: (v) => v * 0.44704, fromBase: (v) => v / 0.44704 },
      { id: "knot", name: "Knots", toBase: (v) => v * 0.514444, fromBase: (v) => v / 0.514444 },
    ],
  },
  Data: {
    base: "byte",
    units: [
      { id: "bit", name: "Bits", toBase: (v) => v / 8, fromBase: (v) => v * 8 },
      { id: "byte", name: "Bytes", toBase: (v) => v, fromBase: (v) => v },
      { id: "kilobyte", name: "Kilobytes (KB)", toBase: (v) => v * 1024, fromBase: (v) => v / 1024 },
      { id: "megabyte", name: "Megabytes (MB)", toBase: (v) => v * Math.pow(1024, 2), fromBase: (v) => v / Math.pow(1024, 2) },
      { id: "gigabyte", name: "Gigabytes (GB)", toBase: (v) => v * Math.pow(1024, 3), fromBase: (v) => v / Math.pow(1024, 3) },
      { id: "terabyte", name: "Terabytes (TB)", toBase: (v) => v * Math.pow(1024, 4), fromBase: (v) => v / Math.pow(1024, 4) },
      { id: "petabyte", name: "Petabytes (PB)", toBase: (v) => v * Math.pow(1024, 5), fromBase: (v) => v / Math.pow(1024, 5) },
    ],
  },
};

const categories = Object.keys(unitData) as Category[];

export default function UnitConverterPage() {
  const [category, setCategory] = useState<Category>("Length");
  
  const [fromUnit, setFromUnit] = useState<string>(unitData["Length"].units[1].id); // km
  const [toUnit, setToUnit] = useState<string>(unitData["Length"].units[4].id); // miles
  
  const [fromValue, setFromValue] = useState<string>("10");
  const [toValue, setToValue] = useState<string>("");

  useEffect(() => {
    // When category changes, set default units
    const units = unitData[category].units;
    setFromUnit(units[0].id);
    if (units.length > 1) {
      setToUnit(units[1].id);
    } else {
      setToUnit(units[0].id);
    }
  }, [category]);

  useEffect(() => {
    convert(fromValue, fromUnit, toUnit, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromUnit, toUnit, category]);

  const convert = (value: string, from: string, to: string, isFromToTo: boolean) => {
    const num = parseFloat(value);
    if (isNaN(num)) {
      if (isFromToTo) setToValue("");
      else setFromValue("");
      return;
    }

    const units = unitData[category].units;
    const fromUnitDef = units.find(u => u.id === from);
    const toUnitDef = units.find(u => u.id === to);

    const fromToBase = fromUnitDef?.toBase;
    const fromFromBase = fromUnitDef?.fromBase;
    const toToBase = toUnitDef?.toBase;
    const toFromBase = toUnitDef?.fromBase;

    if (!fromToBase || !fromFromBase || !toToBase || !toFromBase) return;

    if (isFromToTo) {
      const baseVal = fromToBase(num);
      const toVal = toFromBase(baseVal);
      // Format nicely to avoid crazy precision
      setToValue(parseFloat(toVal.toFixed(6)).toString());
    } else {
      const baseVal = toToBase(num);
      const fromVal = fromFromBase(baseVal);
      setFromValue(parseFloat(fromVal.toFixed(6)).toString());
    }
  };

  const handleFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFromValue(val);
    convert(val, fromUnit, toUnit, true);
  };

  const handleToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setToValue(val);
    convert(val, fromUnit, toUnit, false);
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    setFromValue(toValue);
    setToValue(fromValue);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
        
        {/* Category Selector */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
                category === c 
                  ? "bg-primary text-primary-foreground shadow-sm" 
                  : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Converter Inputs */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex flex-col gap-6">
          
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            {/* From */}
            <div className="flex-1 w-full space-y-2">
              <input
                type="number"
                value={fromValue}
                onChange={handleFromChange}
                className="w-full text-center sm:text-left text-3xl font-bold bg-transparent border-b-2 border-border focus:border-primary outline-none transition-colors py-2 px-1 text-foreground"
                placeholder="0"
              />
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="w-full bg-muted border-none rounded-lg p-3 text-sm font-medium text-foreground focus:ring-2 focus:ring-primary cursor-pointer outline-none"
              >
                {unitData[category].units.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <button
              onClick={handleSwap}
              className="p-3 bg-muted hover:bg-muted/80 text-foreground rounded-full transition-colors shrink-0"
              title="Swap units"
            >
              <ArrowDownUp className="w-5 h-5 sm:rotate-90" />
            </button>

            {/* To */}
            <div className="flex-1 w-full space-y-2">
              <input
                type="number"
                value={toValue}
                onChange={handleToChange}
                className="w-full text-center sm:text-left text-3xl font-bold bg-transparent border-b-2 border-border focus:border-primary outline-none transition-colors py-2 px-1 text-foreground"
                placeholder="0"
              />
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="w-full bg-muted border-none rounded-lg p-3 text-sm font-medium text-foreground focus:ring-2 focus:ring-primary cursor-pointer outline-none"
              >
                {unitData[category].units.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>

        </div>

      </div>
    </ToolLayout>
  );
}
