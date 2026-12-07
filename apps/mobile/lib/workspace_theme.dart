import 'package:flutter/material.dart';

class WorkspaceTheme {
  static ThemeData build(Brightness brightness) {
    final scheme = _colors(brightness);
    final base = ThemeData(colorScheme: scheme, useMaterial3: true);
    return base.copyWith(
      scaffoldBackgroundColor: scheme.surface,
      textTheme: base.textTheme.copyWith(
        headlineLarge: base.textTheme.headlineLarge?.copyWith(
            fontSize: 32, fontWeight: FontWeight.w700, letterSpacing: -1),
        headlineSmall: base.textTheme.headlineSmall?.copyWith(
            fontSize: 24, fontWeight: FontWeight.w700, letterSpacing: -0.5),
        titleMedium: base.textTheme.titleMedium
            ?.copyWith(fontSize: 16, fontWeight: FontWeight.w600),
        bodyMedium:
            base.textTheme.bodyMedium?.copyWith(fontSize: 14, height: 1.5),
      ),
      appBarTheme: AppBarTheme(
          backgroundColor: scheme.surface,
          foregroundColor: scheme.onSurface,
          centerTitle: false,
          elevation: 0,
          scrolledUnderElevation: 0,
          titleTextStyle: base.textTheme.titleLarge
              ?.copyWith(color: scheme.onSurface, fontWeight: FontWeight.w700)),
      cardTheme: CardThemeData(
          color: scheme.surfaceContainerLowest,
          elevation: 0,
          margin: EdgeInsets.zero,
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(20))),
      inputDecorationTheme: _inputs(scheme),
      filledButtonTheme: FilledButtonThemeData(
          style: FilledButton.styleFrom(
              minimumSize: const Size(0, 52),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14)))),
      outlinedButtonTheme: OutlinedButtonThemeData(
          style: OutlinedButton.styleFrom(
              minimumSize: const Size(0, 48),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14)))),
      navigationBarTheme: NavigationBarThemeData(
          backgroundColor: scheme.surfaceContainerLowest,
          indicatorColor: scheme.primaryContainer,
          labelTextStyle: WidgetStatePropertyAll(base.textTheme.labelMedium
              ?.copyWith(fontWeight: FontWeight.w600))),
    );
  }

  static ColorScheme _colors(Brightness brightness) {
    final dark = brightness == Brightness.dark;
    return ColorScheme.fromSeed(
            seedColor: const Color(0xFF245A46), brightness: brightness)
        .copyWith(
      primary: dark ? const Color(0xFFADE0C3) : const Color(0xFF245A46),
      onPrimary: dark ? const Color(0xFF123C2B) : Colors.white,
      surface: dark ? const Color(0xFF15231C) : const Color(0xFFF5F8F6),
      surfaceContainerLowest: dark ? const Color(0xFF1D2E25) : Colors.white,
      surfaceContainerLow:
          dark ? const Color(0xFF20352A) : const Color(0xFFEAF2ED),
      outlineVariant: dark ? const Color(0xFF3A5144) : const Color(0xFFDCE6DF),
    );
  }

  static InputDecorationTheme _inputs(ColorScheme scheme) {
    final outline = OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: BorderSide(color: scheme.outlineVariant));
    return InputDecorationTheme(
        filled: true,
        fillColor: scheme.surfaceContainerLowest,
        border: outline,
        enabledBorder: outline,
        focusedBorder: outline.copyWith(
            borderSide: BorderSide(color: scheme.primary, width: 2)),
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 16, vertical: 18));
  }
}
