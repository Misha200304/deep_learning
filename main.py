from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI, HTTPException
from torchvision import datasets, transforms
import torch
import torch.nn as nn
import random

transform = transforms.ToTensor()

test_dataset = datasets.MNIST(
    root="./data",
    train=False,
    download=True,
    transform=transform,
)

train_dataset = datasets.MNIST(
    root="./data",
    train=True,
    download=True,
    transform=transform,
)

app = FastAPI()

model = nn.Sequential(
    nn.Flatten(),
    nn.Linear(784, 128),
    nn.ReLU(),
    nn.Linear(128, 64),
    nn.ReLU(),
    nn.Linear(64, 10),
)
model.load_state_dict(torch.load("model.pth", map_location=torch.device("cpu")))
model.eval()


@app.get("/image")
def get_image():
    idx = random.randrange(len(test_dataset))
    image_as_list = test_dataset.data[idx].tolist()
    return {
        "index": idx,
        "image": image_as_list,
    }


@app.get("/predict")
def predict(index: int):
    if index < 0 or index >= len(test_dataset):
        raise HTTPException(
            status_code=400,
            detail=f"index must be between 0 and {len(test_dataset) - 1}",
        )

    image, label = test_dataset[index]
    with torch.no_grad():
        # Add batch dimension: [1, 1, 28, 28]
        output = model(image.unsqueeze(0))
        prediction = int(output.argmax(dim=1).item())

    return {
        "index": index,
        "prediction": prediction,
        "actual_label": int(label),
    }


app.mount("/", StaticFiles(directory="static", html=True), name="static")
