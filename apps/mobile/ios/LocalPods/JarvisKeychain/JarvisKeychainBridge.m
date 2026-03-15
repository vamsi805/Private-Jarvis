#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(JarvisKeychain, NSObject)

RCT_EXTERN_METHOD(set:(NSString *)value forKey:(NSString *)key)
RCT_EXTERN_METHOD(get:(NSString *)key)
RCT_EXTERN_METHOD(delete:(NSString *)key)
RCT_EXTERN_METHOD(clear:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)

@end
