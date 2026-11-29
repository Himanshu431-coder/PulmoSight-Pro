import cv2
import numpy as np
import tensorflow as tf
import base64
from tensorflow.keras.preprocessing import image as keras_image
from tensorflow.keras.applications.densenet import preprocess_input


def generate_gradcam(img_path, model, target_size=(224, 224)):
    """
    Bulletproof Grad-CAM for TensorFlow 2.19.
    Fixes: 'Dense' object has no attribute 'output_shape'
    Fixes: Keras UserWarning about input structure mismatch
    """
    # 1. Load and preprocess
    img = keras_image.load_img(img_path, target_size=target_size)
    img_array = keras_image.img_to_array(img)
    img_expanded = np.expand_dims(img_array, axis=0)
    img_preprocessed = preprocess_input(img_expanded.copy())

    # 2. BULLETPROOF layer search — 3 fallback methods
    last_conv_layer = None
    
    # Method A: Check by TensorFlow class type (Most reliable)
    for layer in reversed(model.layers):
        if isinstance(layer, tf.keras.layers.Conv2D):
            last_conv_layer = layer
            break
            
    # Method B: Check by layer name containing 'conv'
    if last_conv_layer is None:
        for layer in reversed(model.layers):
            if 'conv' in layer.name.lower():
                try:
                    if len(layer.output_shape) == 4:
                        last_conv_layer = layer
                        break
                except Exception:
                    pass
                    
    # Method C: Hardcoded fallback for DenseNet121
    if last_conv_layer is None:
        try:
            last_conv_layer = model.get_layer('conv5_block16_2_conv')
        except ValueError:
            pass

    if last_conv_layer is None:
        print(f"   ❌ Available layers: {[l.name for l in model.layers[-5:]]}")
        raise ValueError("No Conv2D layer found in model.")

    print(f"   🎯 Grad-CAM layer: {last_conv_layer.name}")

    # 3. Build gradient model 
    # FIX: Use model.input (singular) instead of model.inputs (plural) 
    # to prevent the TF 2.19 UserWarning about input structure mismatch.
    grad_model = tf.keras.models.Model(
        inputs=model.input,
        outputs=[last_conv_layer.output, model.output]
    )

    # 4. Compute gradients
    with tf.GradientTape() as tape:
        conv_output, predictions = grad_model(img_preprocessed)
        pred_index = tf.argmax(predictions[0])
        class_score = predictions[:, pred_index]

    grads = tape.gradient(class_score, conv_output)

    # 5. Pool gradients — use numpy to avoid TF tensor issues
    conv_output_np = conv_output[0].numpy()
    grads_np = grads[0].numpy()

    # Global average pooling of gradients
    pooled_grads = np.mean(grads_np, axis=(0, 1))

    # Weight each channel by its gradient importance
    for i in range(pooled_grads.shape[-1]):
        conv_output_np[:, :, i] *= pooled_grads[i]

    # 6. Generate heatmap
    heatmap = np.mean(conv_output_np, axis=-1)
    heatmap = np.maximum(heatmap, 0)  # ReLU

    # Safe normalization (prevent division by zero)
    max_val = np.max(heatmap)
    if max_val > 0:
        heatmap /= max_val
    else:
        heatmap = np.zeros_like(heatmap)

    # 7. Resize and colorize
    heatmap_resized = cv2.resize(heatmap, target_size)
    heatmap_uint8 = np.uint8(255 * heatmap_resized)
    heatmap_colored = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)

    # 8. Overlay on original image
    original_bgr = cv2.cvtColor(np.uint8(img_array), cv2.COLOR_RGB2BGR)
    overlay = cv2.addWeighted(original_bgr, 0.55, heatmap_colored, 0.45, 0)

    # 9. Encode as base64 PNG
    _, buffer = cv2.imencode('.png', overlay)
    heatmap_b64 = base64.b64encode(buffer).decode('utf-8')

    return heatmap_b64, int(pred_index)
