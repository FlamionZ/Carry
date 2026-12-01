param(
  [string]$VoiceName = 'Microsoft Zira Desktop'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$project = Split-Path -Parent $PSScriptRoot
$scenes = Get-Content -LiteralPath (Join-Path $project 'src/story.json') -Encoding UTF8 -Raw | ConvertFrom-Json
$output = Join-Path $project 'public/generated'
New-Item -ItemType Directory -Path $output -Force | Out-Null

$voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
  $voice.SelectVoice($VoiceName)
  $voice.Rate = 0
  $voice.Volume = 100
  foreach ($scene in $scenes) {
    for ($index = 0; $index -lt $scene.voices.Count; $index++) {
      $path = Join-Path $output ('voice-' + $scene.id + '-' + $index + '.wav')
      $voice.SetOutputToWaveFile($path)
      $voice.Speak([string]$scene.voices[$index])
      $voice.SetOutputToNull()
    }
  }
} finally {
  $voice.Dispose()
}
