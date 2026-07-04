#import "RCTNativeMatrimonyKit.h"

#import <LocalAuthentication/LocalAuthentication.h>
#import <UIKit/UIKit.h>

@implementation RCTNativeMatrimonyKit

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeMatrimonyKitSpecJSI>(params);
}

+ (NSString *)moduleName
{
  return @"NativeMatrimonyKit";
}

- (void)getBiometricAvailability:(RCTPromiseResolveBlock)resolve
                          reject:(RCTPromiseRejectBlock)reject
{
  LAContext *context = [[LAContext alloc] init];
  NSError *error = nil;
  BOOL canEvaluate =
      [context canEvaluatePolicy:LAPolicyDeviceOwnerAuthenticationWithBiometrics error:&error];

  NSString *biometryType = @"none";
  if (@available(iOS 11.0, *)) {
    switch (context.biometryType) {
      case LABiometryTypeFaceID:
        biometryType = @"faceId";
        break;
      case LABiometryTypeTouchID:
        biometryType = @"touchId";
        break;
      default:
        biometryType = @"none";
        break;
    }
  }

  resolve(@{
    @"available" : @(canEvaluate),
    @"biometryType" : biometryType,
  });
}

- (void)authenticateWithBiometrics:(NSString *)reason
                           resolve:(RCTPromiseResolveBlock)resolve
                            reject:(RCTPromiseRejectBlock)reject
{
  LAContext *context = [[LAContext alloc] init];
  context.localizedFallbackTitle = @"";

  [context evaluatePolicy:LAPolicyDeviceOwnerAuthenticationWithBiometrics
          localizedReason:reason
                    reply:^(BOOL success, NSError *_Nullable error) {
                      dispatch_async(dispatch_get_main_queue(), ^{
                        if (success) {
                          resolve(@{
                            @"success" : @YES,
                            @"errorCode" : [NSNull null],
                            @"errorMessage" : [NSNull null],
                          });
                          return;
                        }

                        NSString *code = error ? [@(error.code) stringValue] : @"unknown";
                        resolve(@{
                          @"success" : @NO,
                          @"errorCode" : code,
                          @"errorMessage" : error.localizedDescription ?: @"Authentication failed",
                        });
                      });
                    }];
}

- (void)compressImage:(NSString *)filePath
             maxWidth:(double)maxWidth
            maxHeight:(double)maxHeight
              quality:(double)quality
              resolve:(RCTPromiseResolveBlock)resolve
               reject:(RCTPromiseRejectBlock)reject
{
  dispatch_async(
      dispatch_get_global_queue(QOS_CLASS_USER_INITIATED, 0), ^{
        @try {
          NSString *normalizedPath =
              [filePath stringByReplacingOccurrencesOfString:@"file://" withString:@""];
          UIImage *image = [UIImage imageWithContentsOfFile:normalizedPath];
          if (image == nil) {
            reject(@"IMAGE_NOT_FOUND",
                   [NSString stringWithFormat:@"Unable to load image at %@", filePath],
                   nil);
            return;
          }

          const CGFloat width = image.size.width;
          const CGFloat height = image.size.height;
          const CGFloat widthRatio = maxWidth / width;
          const CGFloat heightRatio = maxHeight / height;
          const CGFloat ratio = MIN(MIN(widthRatio, heightRatio), 1.0);

          const CGSize newSize = CGSizeMake(width * ratio, height * ratio);
          UIGraphicsImageRenderer *renderer =
              [[UIGraphicsImageRenderer alloc] initWithSize:newSize];
          UIImage *scaled = [renderer
              imageWithActions:^(UIGraphicsImageRendererContext *_Nonnull rendererContext) {
                [image drawInRect:CGRectMake(0, 0, newSize.width, newSize.height)];
              }];

          const CGFloat jpegQuality = MAX(0.01, MIN(quality / 100.0, 1.0));
          NSData *jpegData = UIImageJPEGRepresentation(scaled, jpegQuality);
          if (jpegData == nil) {
            reject(@"COMPRESSION_FAILED", @"JPEG compression failed", nil);
            return;
          }

          NSString *fileName =
              [NSString stringWithFormat:@"compressed_%@.jpg", [[NSUUID UUID] UUIDString]];
          NSString *outputPath = [NSTemporaryDirectory() stringByAppendingPathComponent:fileName];
          if (![jpegData writeToFile:outputPath atomically:YES]) {
            reject(@"WRITE_FAILED", @"Unable to write compressed image", nil);
            return;
          }

          resolve(@{
            @"uri" : [NSString stringWithFormat:@"file://%@", outputPath],
            @"width" : @((NSInteger)newSize.width),
            @"height" : @((NSInteger)newSize.height),
            @"sizeBytes" : @(jpegData.length),
          });
        } @catch (NSException *exception) {
          reject(@"COMPRESSION_ERROR", exception.reason, nil);
        }
      });
}

@end
