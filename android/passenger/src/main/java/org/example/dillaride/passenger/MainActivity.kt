package org.example.dillaride.passenger

import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.app.AppCompatDelegate
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.core.os.LocaleListCompat

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        // An empty app locale means the user has not chosen a language yet.
        // Set English once; AppCompat stores later choices across app launches.
        if (AppCompatDelegate.getApplicationLocales().isEmpty) {
            AppCompatDelegate.setApplicationLocales(
                LocaleListCompat.forLanguageTags("en")
            )
        }

        setContent {
            var showStartupScreen by rememberSaveable { mutableStateOf(true) }

            if (showStartupScreen) {
                PassengerStartupScreen(
                    onAnimationComplete = { showStartupScreen = false }
                )
            } else {
                PassengerAuthApp()
            }
        }
    }
}
