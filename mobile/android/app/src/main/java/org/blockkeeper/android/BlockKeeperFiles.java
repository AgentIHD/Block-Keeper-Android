package org.blockkeeper.android;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;

import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "BlockKeeperFiles")
public class BlockKeeperFiles extends Plugin {
    private final ExecutorService writer = Executors.newSingleThreadExecutor();
    private File video;

    @PluginMethod
    public void beginVideo(PluginCall call) {
        writer.execute(() -> {
            try {
                clearStagedVideo();
                video = File.createTempFile("blockkeeper-video-", ".part", getContext().getCacheDir());
                call.resolve();
            } catch (IOException error) {
                call.reject("Could not prepare the video for export.", error);
            }
        });
    }

    @PluginMethod
    public void appendVideo(PluginCall call) {
        String chunk = call.getString("chunk");
        if (chunk == null || chunk.length() > 360_000) {
            call.reject("Invalid video data.");
            return;
        }
        writer.execute(() -> {
            if (video == null) {
                call.reject("No video is being exported.");
                return;
            }
            try (FileOutputStream output = new FileOutputStream(video, true)) {
                output.write(Base64.decode(chunk, Base64.DEFAULT));
                call.resolve();
            } catch (IOException | IllegalArgumentException error) {
                call.reject("Could not prepare the video for export.", error);
            }
        });
    }

    @PluginMethod
    public void discardStagedVideo(PluginCall call) {
        writer.execute(() -> {
            clearStagedVideo();
            call.resolve();
        });
    }

    private void clearStagedVideo() {
        if (video != null) {
            video.delete();
            video = null;
        }
    }

    @PluginMethod
    public void saveVideo(PluginCall call) {
        String name = call.getString("name");
        String type = call.getString("mimeType", "");
        if (name == null || (!type.equals("video/webm") && !type.equals("video/mp4"))) {
            call.reject("Missing video filename or type.");
            return;
        }
        chooseDestination(call, name, type);
    }

    @PluginMethod
    public void saveText(PluginCall call) {
        String name = call.getString("name");
        String contents = call.getString("contents");
        if (name == null || contents == null) {
            call.reject("Missing export filename or contents.");
            return;
        }

        chooseDestination(call, name, call.getString("mimeType", "application/json"));
    }

    private void chooseDestination(PluginCall call, String name, String mimeType) {
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(mimeType);
        intent.putExtra(Intent.EXTRA_TITLE, name);
        startActivityForResult(call, intent, "onDestinationSelected");
    }

    @ActivityCallback
    private void onDestinationSelected(PluginCall call, ActivityResult result) {
        if (call == null) return;

        if (result.getResultCode() != Activity.RESULT_OK) {
            call.resolve(new JSObject().put("saved", false));
            return;
        }

        Intent data = result.getData();
        Uri uri = data == null ? null : data.getData();
        if (uri == null) {
            call.reject("The file picker returned no destination.");
            return;
        }

        writer.execute(() -> {
            boolean isVideo = "saveVideo".equals(call.getMethodName());
            if (isVideo && (video == null || video.length() == 0)) {
                call.reject("No video is ready to export.");
                return;
            }
            try (OutputStream output = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                if (output == null) throw new IOException("The selected location could not be opened.");
                if (isVideo) {
                    Files.copy(video.toPath(), output);
                } else {
                    output.write(call.getString("contents").getBytes(StandardCharsets.UTF_8));
                }
            } catch (IOException | SecurityException error) {
                call.reject("The selected file could not be written.", error);
                return;
            }
            call.resolve(new JSObject().put("saved", true));
        });
    }

    @Override
    protected void handleOnDestroy() {
        writer.execute(this::clearStagedVideo);
        writer.shutdown();
    }
}
