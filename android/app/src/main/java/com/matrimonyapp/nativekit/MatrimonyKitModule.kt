package com.matrimonyapp.nativekit

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.annotations.ReactModule
import java.io.File
import java.io.FileOutputStream
import kotlin.math.roundToInt

@ReactModule(name = MatrimonyKitModule.NAME)
class MatrimonyKitModule(private val context: ReactApplicationContext) :
  NativeMatrimonyKitSpec(context) {

  override fun getName(): String = NAME

  override fun getBiometricAvailability(promise: Promise) {
    val biometricManager = BiometricManager.from(context)
    val authenticators =
      BiometricManager.Authenticators.BIOMETRIC_STRONG or
        BiometricManager.Authenticators.BIOMETRIC_WEAK
    val status = biometricManager.canAuthenticate(authenticators)

    val result = Arguments.createMap()
    result.putBoolean("available", status == BiometricManager.BIOMETRIC_SUCCESS)
    result.putString(
      "biometryType",
      if (status == BiometricManager.BIOMETRIC_SUCCESS) "biometric" else "none",
    )
    promise.resolve(result)
  }

  override fun authenticateWithBiometrics(reason: String, promise: Promise) {
    val activity = context.currentActivity as? FragmentActivity
    if (activity == null) {
      resolveAuthResult(promise, false, "NO_ACTIVITY", "No active Activity")
      return
    }

    val availability = BiometricManager.from(context).canAuthenticate(
      BiometricManager.Authenticators.BIOMETRIC_STRONG or
        BiometricManager.Authenticators.BIOMETRIC_WEAK,
    )
    if (availability != BiometricManager.BIOMETRIC_SUCCESS) {
      resolveAuthResult(
        promise,
        false,
        mapAvailabilityError(availability),
        "Biometric authentication is not available",
      )
      return
    }

    val executor = ContextCompat.getMainExecutor(context)
    val prompt =
      BiometricPrompt(
        activity,
        executor,
        object : BiometricPrompt.AuthenticationCallback() {
          override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
            resolveAuthResult(promise, true, null, null)
          }

          override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
            resolveAuthResult(promise, false, mapPromptError(errorCode), errString.toString())
          }
        },
      )

    val promptInfo =
      BiometricPrompt.PromptInfo.Builder()
        .setTitle("Authentication required")
        .setSubtitle(reason)
        .setNegativeButtonText("Cancel")
        .setAllowedAuthenticators(
          BiometricManager.Authenticators.BIOMETRIC_STRONG or
            BiometricManager.Authenticators.BIOMETRIC_WEAK,
        )
        .build()

    activity.runOnUiThread { prompt.authenticate(promptInfo) }
  }

  override fun compressImage(
    filePath: String,
    maxWidth: Double,
    maxHeight: Double,
    quality: Double,
    promise: Promise,
  ) {
    try {
      val maxW = maxWidth.roundToInt().coerceAtLeast(1)
      val maxH = maxHeight.roundToInt().coerceAtLeast(1)
      val jpegQuality = quality.roundToInt().coerceIn(1, 100)

      val bounds = readImageBounds(filePath)
      val sampleSize = calculateInSampleSize(bounds.first, bounds.second, maxW, maxH)
      val decoded = decodeBitmap(filePath, sampleSize)
        ?: throw IllegalArgumentException("Unable to decode image: $filePath")

      val scaled = scaleBitmap(decoded, maxW, maxH)
      if (scaled !== decoded) {
        decoded.recycle()
      }

      val outputFile = File(context.cacheDir, "compressed_${System.currentTimeMillis()}.jpg")
      FileOutputStream(outputFile).use { stream ->
        if (!scaled.compress(Bitmap.CompressFormat.JPEG, jpegQuality, stream)) {
          throw IllegalStateException("Bitmap compression failed")
        }
      }

      val result = Arguments.createMap()
      result.putString("uri", "file://${outputFile.absolutePath}")
      result.putInt("width", scaled.width)
      result.putInt("height", scaled.height)
      result.putDouble("sizeBytes", outputFile.length().toDouble())
      scaled.recycle()
      promise.resolve(result)
    } catch (error: Exception) {
      promise.reject("COMPRESSION_ERROR", error.message, error)
    }
  }

  private fun readImageBounds(filePath: String): Pair<Int, Int> {
    val options = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    openImageStream(filePath).use { stream ->
      BitmapFactory.decodeStream(stream, null, options)
    }
    if (options.outWidth <= 0 || options.outHeight <= 0) {
      throw IllegalArgumentException("Invalid image dimensions for: $filePath")
    }
    return options.outWidth to options.outHeight
  }

  private fun decodeBitmap(filePath: String, sampleSize: Int): Bitmap? {
    val options =
      BitmapFactory.Options().apply {
        inSampleSize = sampleSize
        inJustDecodeBounds = false
      }
    return openImageStream(filePath).use { stream ->
      BitmapFactory.decodeStream(stream, null, options)
    }
  }

  private fun openImageStream(filePath: String) =
    if (filePath.startsWith("content://")) {
      context.contentResolver.openInputStream(Uri.parse(filePath))
        ?: throw IllegalArgumentException("Unable to open content URI: $filePath")
    } else {
      val normalized = filePath.removePrefix("file://")
      File(normalized).inputStream()
    }

  private fun scaleBitmap(source: Bitmap, maxWidth: Int, maxHeight: Int): Bitmap {
    val width = source.width
    val height = source.height
    val ratio = minOf(maxWidth.toFloat() / width, maxHeight.toFloat() / height, 1f)
    if (ratio >= 1f) {
      return source
    }

    val targetWidth = (width * ratio).roundToInt().coerceAtLeast(1)
    val targetHeight = (height * ratio).roundToInt().coerceAtLeast(1)
    return Bitmap.createScaledBitmap(source, targetWidth, targetHeight, true)
  }

  private fun calculateInSampleSize(
    width: Int,
    height: Int,
    maxWidth: Int,
    maxHeight: Int,
  ): Int {
    var sampleSize = 1
    var halfWidth = width / 2
    var halfHeight = height / 2

    while (halfWidth / sampleSize >= maxWidth && halfHeight / sampleSize >= maxHeight) {
      sampleSize *= 2
    }
    return sampleSize
  }

  private fun resolveAuthResult(
    promise: Promise,
    success: Boolean,
    errorCode: String?,
    errorMessage: String?,
  ) {
    val result = Arguments.createMap()
    result.putBoolean("success", success)
    if (errorCode == null) {
      result.putNull("errorCode")
    } else {
      result.putString("errorCode", errorCode)
    }
    if (errorMessage == null) {
      result.putNull("errorMessage")
    } else {
      result.putString("errorMessage", errorMessage)
    }
    promise.resolve(result)
  }

  private fun mapAvailabilityError(status: Int): String =
    when (status) {
      BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED -> "NOT_ENROLLED"
      BiometricManager.BIOMETRIC_ERROR_NO_HARDWARE -> "NO_HARDWARE"
      BiometricManager.BIOMETRIC_ERROR_HW_UNAVAILABLE -> "HW_UNAVAILABLE"
      BiometricManager.BIOMETRIC_ERROR_SECURITY_UPDATE_REQUIRED -> "SECURITY_UPDATE_REQUIRED"
      else -> "UNAVAILABLE"
    }

  private fun mapPromptError(errorCode: Int): String =
    when (errorCode) {
      BiometricPrompt.ERROR_CANCELED,
      BiometricPrompt.ERROR_USER_CANCELED,
      BiometricPrompt.ERROR_NEGATIVE_BUTTON -> "USER_CANCELLED"
      BiometricPrompt.ERROR_LOCKOUT -> "LOCKOUT"
      BiometricPrompt.ERROR_LOCKOUT_PERMANENT -> "LOCKOUT_PERMANENT"
      BiometricPrompt.ERROR_NO_BIOMETRICS -> "NOT_ENROLLED"
      BiometricPrompt.ERROR_HW_NOT_PRESENT -> "NO_HARDWARE"
      BiometricPrompt.ERROR_HW_UNAVAILABLE -> "HW_UNAVAILABLE"
      else -> "AUTH_FAILED"
    }

  companion object {
    const val NAME = "NativeMatrimonyKit"
  }
}
