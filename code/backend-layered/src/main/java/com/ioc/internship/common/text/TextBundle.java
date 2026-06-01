package com.ioc.internship.common.text;

import java.util.Locale;
import java.util.ResourceBundle;

public final class TextBundle {
    private static final String BASENAME = "text.messages";
    private static ResourceBundle bundle = ResourceBundle.getBundle(BASENAME, new Locale("vi"));

    private TextBundle() {}

    public static String getText(String key) {
        try {
            return bundle.getString(key);
        } catch (Exception e) {
            return key;
        }
    }

    public static void setLocale(Locale locale) {
        bundle = ResourceBundle.getBundle(BASENAME, locale);
    }
}
