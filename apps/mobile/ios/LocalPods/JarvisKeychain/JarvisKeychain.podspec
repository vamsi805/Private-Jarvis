Pod::Spec.new do |s|
  s.name         = "JarvisKeychain"
  s.version      = "0.1.0"
  s.summary      = "iOS Keychain wrapper for Jarvis"
  s.homepage     = "https://github.com/private-jarvis"
  s.license      = "MIT"
  s.author       = { "Private Jarvis" => "dev@privatejarvis.app" }
  s.platform     = :ios, "14.0"
  s.source       = { :path => "." }
  s.source_files = "*.{swift,m,h}"
  s.dependency "React-Core"
  s.frameworks   = "Security"
end
